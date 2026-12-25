from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from subprocess import run
from base64 import b64encode
import os

# ==========================================
# CONFIGURACIÓN DEL PROYECTO
# ==========================================

BASE = Path(__file__).resolve().parent

os.chdir(BASE)

NOMBRE_PROYECTO = "Navidad_Musica_3D"

ARCHIVO_HTML = BASE / f"{NOMBRE_PROYECTO}.html"

ARCHIVO_ZIP = BASE / f"{NOMBRE_PROYECTO}.zip"


# ==========================================
# VERIFICAR ARCHIVOS
# ==========================================

archivos_necesarios = [
    "index.html",
    "style.css",
    "main.js",
    "escena.js",
    "package.json",
    "GreatVibes.woff2"
]

print("Verificando archivos del proyecto...")

for archivo in archivos_necesarios:

    if not Path(archivo).exists():

        raise FileNotFoundError(
            f"No se encontró el archivo: {archivo}"
        )

    print(f"Correcto: {archivo}")


# ==========================================
# INSTALAR DEPENDENCIAS
# ==========================================

npm = "npm.cmd" if os.name == "nt" else "npm"

esbuild = BASE / "node_modules" / ".bin" / (
    "esbuild.cmd" if os.name == "nt" else "esbuild"
)

if not esbuild.exists():

    print("Instalando dependencias...")

    run(
        [npm, "install"],
        check=True
    )

    print("Dependencias instaladas correctamente.")


# ==========================================
# GENERAR MOTOR GRÁFICO 3D
# ==========================================

print("Generando motor gráfico 3D...")

run(
    [
        str(esbuild),
        "escena.js",
        "--bundle",
        "--minify",
        "--outfile=motor.js"
    ],
    check=True
)

print("Motor gráfico generado correctamente.")


# ==========================================
# LEER ARCHIVOS
# ==========================================

html = Path("index.html").read_text(
    encoding="utf-8"
)

css = Path("style.css").read_text(
    encoding="utf-8"
)

main_js = Path("main.js").read_text(
    encoding="utf-8"
)

motor_js = Path("motor.js").read_text(
    encoding="utf-8"
)


# ==========================================
# INCORPORAR TIPOGRAFÍA
# ==========================================

print("Incorporando tipografía Great Vibes...")

fuente = Path("GreatVibes.woff2").read_bytes()

fuente_base64 = b64encode(fuente).decode("ascii")

css = css.replace(
    "GreatVibes.woff2",
    "data:font/woff2;base64," + fuente_base64
)

licencia_fuente = Path("LICENSE-GreatVibes.txt")

if licencia_fuente.exists():

    css += (
        "\n/*\n"
        + licencia_fuente.read_text(encoding="utf-8")
        + "\n*/"
    )


# ==========================================
# INCORPORAR ESTILOS CSS
# ==========================================

print("Incorporando estilos visuales...")

html = html.replace(

    '<link rel="stylesheet" href="style.css">',

    "<style>\n"
    + css
    + "\n</style>"

)


# ==========================================
# INCORPORAR MOTOR 3D
# ==========================================

print("Incorporando motor 3D...")

motor_js = motor_js.replace(
    "</script",
    "<\\/script"
)

html = html.replace(

    '<script src="motor.js"></script>',

    "<script>\n"
    + motor_js
    + "\n</script>"

)


# ==========================================
# INCORPORAR ANIMACIONES
# ==========================================

print("Incorporando animaciones...")

main_js = main_js.replace(
    "</script",
    "<\\/script"
)

html = html.replace(

    '<script src="main.js"></script>',

    "<script>\n"
    + main_js
    + "\n</script>"

)


# ==========================================
# VERIFICAR MÚSICA
# ==========================================

musica = Path("musica.mp3")

if musica.exists():

    print("Música encontrada correctamente.")

else:

    print("Música pendiente de agregar.")


# ==========================================
# GENERAR HTML FINAL
# ==========================================

print("Generando página navideña...")

ARCHIVO_HTML.write_text(
    html,
    encoding="utf-8"
)

print("Página HTML generada correctamente.")


# ==========================================
# CREAR ARCHIVO ZIP
# ==========================================

print("Creando archivo ZIP...")

archivos_proyecto = [

    "index.html",

    "main.js",

    "style.css",

    "escena.js",

    "motor.js",

    "package.json",

    "package-lock.json",

    "build.py",

    "GreatVibes.woff2",

    "musica.mp3",

    "LEEME.txt",

    "LICENSE-GreatVibes.txt"

]

with ZipFile(
    ARCHIVO_ZIP,
    "w",
    compression=ZIP_DEFLATED
) as zip_archivo:

    for archivo in archivos_proyecto:

        ruta = BASE / archivo

        if ruta.exists():

            zip_archivo.write(
                ruta,
                arcname=archivo
            )

            print(f"Agregado: {archivo}")

    licencia_three = (
        BASE
        / "node_modules"
        / "three"
        / "LICENSE"
    )

    if licencia_three.exists():

        zip_archivo.write(
            licencia_three,
            arcname="LICENSE-Three.txt"
        )


# ==========================================
# VERIFICAR ARCHIVO ZIP
# ==========================================

with ZipFile(ARCHIVO_ZIP, "r") as archivo:

    error = archivo.testzip()

    if error is not None:

        raise RuntimeError(
            f"Error en el archivo: {error}"
        )


# ==========================================
# FINALIZACIÓN
# ==========================================

print()
print("========================================")
print(" PROYECTO NAVIDEÑO GENERADO CON ÉXITO")
print("========================================")
print()

print("Motor gráfico: motor.js")

print(f"Página final: {ARCHIVO_HTML.name}")

print(f"Proyecto completo: {ARCHIVO_ZIP.name}")

print()

print("La página está lista para utilizarse.")