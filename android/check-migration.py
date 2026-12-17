"""Host SQLite smoke test for production v1 schema, migration and DAO SQL."""
import json
import re
import sqlite3
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parent / "app"
source = root / "src/main/java/com/parkai/app"
entity = json.loads((root / "schemas/com.parkai.app.ParkingDatabase/1.json").read_text())["database"]["entities"][0]
migration = re.search(r'db.execSQL\("([^"]+)"', (source / "ParkingDatabase.java").read_text())[1]
queries = re.findall(r'@Query\("([^"]+)"\)', (source / "LocalSessionDao.java").read_text())
resolve = next(sql for sql in queries if "reviewedAt=" in sql)
with tempfile.TemporaryDirectory() as tmp:
    db = Path(tmp) / "parking.db"
    con = sqlite3.connect(db)
    for spec in [entity, *entity["indices"]]:
        con.execute(spec["createSql"].replace("${TABLE_NAME}", entity["tableName"]))
    con.execute("""INSERT INTO local_sessions(id,workspace,plate,entryMs,ratePaise,graceMinutes,
        capPaise,tariffVersion,status,settlement,revision)
        VALUES('a','local-demo','',100,3000,0,-1,1,'active','pending',1)""")
    con.commit()
    con.close()
    con = sqlite3.connect(db)
    con.execute(migration)
    params = dict(workspace="local-demo", id="a", plate="DEMO001", revision=1, at=200)
    assert con.execute(resolve, {**params, "workspace": "local-actual"}).rowcount == 0
    assert con.execute(resolve, params).rowcount == 1
    assert con.execute(resolve, params).rowcount == 0
    con.commit()
    con.close()
    con = sqlite3.connect(db)
    assert con.execute("SELECT plate,openKey,revision,reviewedAt,ratePaise,status FROM local_sessions").fetchone() == (
        "DEMO001", "DEMO001", 2, 200, 3000, "active")
    con.close()
print("SQLite v1 migration, workspace isolation, stale review and reopen passed")
