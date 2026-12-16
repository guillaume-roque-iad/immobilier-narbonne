"""Reproduce the 16 December 2026 snapshot.
Run python _build/phase4/rebuild.py FOLDER > /tmp/series.json
Place the six downloaded CSV.gz files in FOLDER as YEAR-DEPT.gz.
Source https://files.data.gouv.fr/geo-dvf/latest/csv/{year}/departements/{dept}.csv.gz
The public files may change. Check the SHA256 fingerprints before replacing data.
"""
import sys, hashlib
from pathlib import Path
checks={
 "2025-11.gz": "10dbf950de94c7aff92e822c1d65a826a932247276df6ff98e71006745b3c4b7",
 "2025-34.gz": "45745325d534e6d39cb9b22c0b0912e5c660bb52f5bfe1cf1c09519c12493bfd",
 "2023-11.gz": "0c8f1364a665136f889674774a91329ec4218f3aaae85622e24766dbae308ce9",
 "2023-34.gz": "bda8b4abe8a1e14af7545968fb151876d8448aad48422c331b89f4853627c8ca",
 "2024-11.gz": "6ad370a7cee6ceacf5c8a91ccfc300a5997d1a40fc2f76e1f03f4f9a827127e2",
 "2024-34.gz": "f32a2b28eae2518eba19ca5768305b42bac55ea700dedd275cd5ec008261ab92",
}
import gzip,csv,statistics as st,collections,json
towns=['Béziers','Carcassonne','Pézenas','Saint-Chinian','Saint-Pons-de-Thomières','Sète','Bédarieux','Lamalou-les-Bains','Olonzac','Rieux-Minervois','Bize-Minervois','Narbonne','Lézignan-Corbières','Quarante']
scope=towns[-3:]+["Carcassonne","Saint-Chinian","Saint-Pons-de-Thomières"]
audit=collections.Counter()
land=collections.defaultdict(list)
g=collections.defaultdict(list)
for name, sha in checks.items():
 f=Path(sys.argv[1])/name
 if hashlib.sha256(f.read_bytes()).hexdigest()!=sha:
  raise ValueError(f"Different source file: {name}")
 m=collections.defaultdict(list)
 for r in csv.DictReader(gzip.open(f,'rt')):
  if r['nom_commune'] in scope and r['nature_mutation']!='Vente':audit['nonSaleLines']+=1
  if r['nature_mutation']=='Vente':m[r['id_mutation']].append(r)
 for a in m.values():
  homes=[r for r in a if r['type_local'] in ['Maison','Appartement']]
  if any(row['nom_commune'] in scope for row in a):
   audit['examined']+=1
   if not homes:audit['noHome']+=1
   elif any(row['code_type_local']=='4' for row in a):audit['business']+=1
   elif len(homes)>1:audit['multiple']+=1
   elif homes[0]['nom_commune'] not in scope:audit['outside']+=1
   elif not float(homes[0]['valeur_fonciere'] or 0):audit['missing']+=1
   elif float(homes[0]['valeur_fonciere'])<1000:audit['low']+=1
   elif float(homes[0]['surface_reelle_bati'] or 0)<=0:audit['area']+=1
   else:audit['accepted']+=1
  if len(homes)!=1 or any(r['code_type_local']=='4' for r in a):continue
  r=homes[0];s=float(r['surface_reelle_bati'] or 0);p=float(r['valeur_fonciere'] or 0)
  if s<=0 or p<1000 or r['nom_commune'] not in towns:continue
  if r['nom_commune'] in scope and r['type_local']=='Maison' and r['surface_terrain']:
   land[r['nom_commune']].append(int(r['surface_terrain']))
  g[r['nom_commune'],r['type_local']].append((p,p/s,s,r['adresse_nom_voie'],r['date_mutation'][:4]))
def metrics(v):
 if len(v)<30:
  return [len(v)]
 return [len(v),st.median(x[0] for x in v),round(st.median(x[1] for x in v)),st.median(x[2] for x in v)]
out={}
out['_small']={town:len(g[town,'Appartement']) for town in scope if len(g[town,'Appartement'])<30}
out['_rateQuartiles']={}

for (town,t),v in sorted(g.items()):
 k=town+' '+t[0]
 if len(v)<30:
  print(k,len(v),file=sys.stderr)
  continue
 top,count=collections.Counter(x[3] for x in v).most_common(1)[0]
 if town=='Lézignan-Corbières':
  rates=sorted(x[1] for x in v)
  out['_rateQuartiles'][k]=[round(rates[(len(v)-1)//4]),round(rates[(3*len(v)-1)//4])]
 prices=sorted(x[0] for x in v)
 # Empirical quartiles: first observation reaching 25% / 75%.
 out[k]=dict(all=metrics(v),middle=[prices[(len(v)-1)//4],prices[(3*len(v)-1)//4]],small=metrics([x for x in v if x[2]<60]),
             large=metrics([x for x in v if x[2]>=60]),street=[top,count],
             other=metrics([x for x in v if x[3]!=top]),
             years=[metrics([x for x in v if x[4]==str(y)]) for y in range(2023,2026)])
out['_audit']=dict(audit)
out['_land']={k:st.median(v) for k,v in land.items()}
print(json.dumps(out,ensure_ascii=False,indent=1))
