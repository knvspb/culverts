from xml.etree import ElementTree as ET
from zipfile import ZipFile
from math import isclose
import sys
def parse(f):
 r={}
 with ZipFile(f) as z:
  for i in range(1,8):
   d=ET.fromstring(z.read(f'xl/worksheets/sheet{i}.xml'))
   for c in d.findall('.//{*}c'):
    if c.find('{*}f') is None:continue
    r[i,c.get('r')]=c.findtext('{*}v')
 return r
for fname in sys.argv[1:] or ['test.xlsx']:
 a,b=parse(fname),parse('tmp/'+fname)
 print(fname,len(a),len(b))
 errors=[]
 for k,v in a.items():
  try:assert isclose(float(v),float(b[k]),abs_tol=1e-8,rel_tol=1e-8)
  except:errors.append((k,v,b.get(k)))
 print('errors',len(errors),errors[:8])
 assert not errors
