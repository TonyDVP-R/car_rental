# PyInstaller spec for the portable Windows desktop launcher.
from PyInstaller.utils.hooks import collect_all

datas = [("frontend", "frontend")]
binaries = []
hiddenimports = []
for package in (
    "fastapi", "starlette", "sqlalchemy", "pydantic", "pydantic_core",
    "pydantic_settings", "dotenv", "pymysql",
    "uvicorn", "anyio", "click", "h11", "annotated_types",
):
    package_datas, package_binaries, package_hidden = collect_all(package)
    datas += package_datas
    binaries += package_binaries
    hiddenimports += package_hidden

a = Analysis(
    ["run_app.py"],
    pathex=[],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=["tkinter", "pytest"],
    noarchive=False,
)
pyz = PYZ(a.pure)
exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name="CarRental",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
    disable_windowed_traceback=False,
)
