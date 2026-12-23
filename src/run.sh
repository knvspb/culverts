set -eu
node export-test.cjs
mkdir -p tmp uncached
python - <<'PY'
from zipfile import ZipFile
from glob import glob
import re
for file in glob('test?.xlsx'):
 with ZipFile(file) as r, ZipFile('uncached/'+file,'w') as w:
  for f in r.namelist():
   w.writestr(f,re.sub(b'</f><v>[^<]*</v>',b'</f>',r.read(f)))
PY
soffice -env:UserInstallation=file://$PWD/tmp/office --headless --convert-to xlsx --outdir tmp uncached/*.xlsx
python check.py test?.xlsx
