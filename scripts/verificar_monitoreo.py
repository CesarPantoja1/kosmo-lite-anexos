"""Recalcula el piloto del anexo III sin acceder a Grafana ni a la aplicación."""

import csv
import re
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "datos" / "monitoreo"
ECUADOR = timezone(timedelta(hours=-5))


def leer(archivo):
    with (DATA / archivo).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.reader(f, delimiter=";"))[1:]


def valor(texto):
    return Decimal(texto.replace(",", "."))


def redondear(numero):
    return str(numero.quantize(Decimal("0.001"), rounding=ROUND_HALF_UP)).replace(".", ",")


def comprobar(condicion, mensaje):
    if not condicion:
        raise ValueError(mensaje)


def verificar():
    filas = leer("Muestras_consolidadas.csv")
    marcas = [int(f[11]) for f in filas]
    comprobar(len(marcas) == 119 and all(b - a == 15000 for a, b in zip(marcas, marcas[1:])),
              "La serie debe contener 119 lecturas consecutivas cada 15 s.")
    serie = {}
    for marca, f in zip(marcas, filas):
        instante = datetime.fromtimestamp(marca / 1000, ECUADOR)
        hora = f[1]
        comprobar(instante.strftime("%Y-%m-%d %H:%M:%S") == f"{f[0]} {hora}", hora)
        disponibles = [valor(celda) for celda in f[8:10] if celda]
        comprobar(len(disponibles) == int(f[7]) and sum(disponibles) == valor(f[5]),
                  f"Cobertura de OpenCode a las {hora}")
        # CPU de 1 min, CPU de 5 min, RAM, OpenCode, ejecutor y cobertura de OpenCode.
        serie[hora] = [valor(x) for x in f[2:8]]

    ventanas = {}
    for fila in leer("Resumen_intervalos.csv"):
        tramo, inicio, fin, n = fila[:4]
        horas = [t for t in serie if inicio <= t <= fin]
        comprobar(len(horas) == int(n), f"Número de lecturas de {tramo}")
        columnas = list(zip(*(serie[t] for t in horas)))
        ventanas[tramo] = columnas
        for j, (media, pico) in enumerate([(4, 5), (6, 7), (8, 9), (12, 13), (11, 10)]):
            v = columnas[j]
            comprobar(redondear(mean(v)) == fila[media] and redondear(max(v)) == fila[pico],
                      f"Media o máximo de {tramo}, indicador {j + 1}")
            if j < 3:
                comprobar(horas[v.index(max(v))] == fila[17 + j], f"Hora del máximo de {tramo}")
        comprobar([columnas[5].count(i) for i in (1, 2)] == list(map(int, fila[14:16])),
                  f"Cobertura del tramo {tramo}")

    for j, fila in enumerate(leer("Comparacion_5min.csv")):
        base, codigo, final = (ventanas[k][j] for k in ("01", "06", "09"))
        for datos, pos, pico in ((base, 1, 4), (codigo, 2, 5), (final, 7, 9)):
            comprobar(len(datos) == 21 and redondear(mean(datos)) == fila[pos]
                      and redondear(max(datos)) == fila[pico], fila[0])
        for datos, pos in ((codigo, 3), (final, 8)):
            # La segunda serie de OpenCode no está disponible en todo el recorrido.
            diferencia = "" if j == 3 else redondear(mean(datos) - mean(base))
            comprobar(fila[pos] == diferencia, f"Diferencia de {fila[0]}")
        if j < 3:
            umbral = max(base)
            i = next((i for i in range(len(final)) if max(final[i:]) <= umbral), None)
            retorno = ["", "", ""] if i is None else [
                filas[-len(final) + i][1], str(i * 15), str(len(final) - i)]
            comprobar(fila[13:16] == retorno, f"Retorno de {fila[0]}")
            print(f"{fila[0]} | reposo {fila[1]} | implementación "
                  f"{redondear(mean(ventanas['07'][j]))} | retorno {retorno[0] or 'sin observar'}")

    # El gráfico utiliza la tabla local. Los cálculos anteriores usan la precisión del CSV.
    pagina = (ROOT / "operacion.html").read_text(encoding="utf-8")
    cuerpo = pagina.split('<tbody id="pilot-rows">', 1)[1].split("</tbody>", 1)[0]
    tabla = [re.findall(r"<td>(.*?)</td>", fila)[:4] for fila in re.findall(r"<tr>(.*?)</tr>", cuerpo)]
    esperado = [[hora, *(redondear(v) for v in datos[:3])] for hora, datos in serie.items()]
    comprobar(tabla == esperado, "Las lecturas del gráfico difieren del CSV.")
    print(f"Verificación correcta de {len(filas)} lecturas y {len(ventanas)} intervalos.")


if __name__ == "__main__":
    verificar()
