import json,zipfile,io,re,pathlib,copy
from lxml import etree as E
p=pathlib.Path('../outputs/01a26e3d/naklikay.xlsx')
m=json.load(open('meta.json',encoding='utf8'))
z=zipfile.ZipFile(io.BytesIO(p.read_bytes()))
files={n:z.read(n) for n in z.namelist()}
a='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
r='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
rel='http://schemas.openxmlformats.org/package/2006/relationships'
def save(n,x):files[n]=E.tostring(x,encoding='UTF-8',xml_declaration=True,standalone=True)
for i,(name,col,end) in enumerate(m['meta'],1):
 n=f'xl/worksheets/sheet{i}.xml'
 root=E.fromstring(files[n])
 view=root.find(a+'sheetViews').find(a+'sheetView')
 if i>1:
  for c in list(view):view.remove(c)
  E.SubElement(view,a+'pane',xSplit='2',ySplit='5',topLeftCell='C6',activePane='bottomRight',state='frozen')
  E.SubElement(view,a+'selection',pane='bottomRight',activeCell='C6',sqref='C6')
  root.insert(root.index(root.find(a+'sheetData'))+1,E.Element(a+'autoFilter',ref='B5:'+col+str(end)))
 hl=E.Element(a+'hyperlinks',nsmap={'r':r})
 rr=E.Element('{'+rel+'}Relationships',nsmap={None:rel})
 for j,(k,addr,u) in enumerate(m['links']):
  if k!=i or len(u)>2050:continue
  rid='rId'+str(j+1)
  E.SubElement(hl,a+'hyperlink',{'ref':addr,'{'+r+'}id':rid})
  E.SubElement(rr,'{'+rel+'}Relationship',Id=rid,Target=u,TargetMode='External',Type=r+'/hyperlink')
 root.insert(root.index(root.find(a+('sheetData' if i==1 else 'autoFilter')))+1,hl)
 save(n,root);save('xl/worksheets/_rels/sheet'+str(i)+'.xml.rels',rr)
with zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED) as out:
 for k,v in files.items():out.writestr(k,v)
