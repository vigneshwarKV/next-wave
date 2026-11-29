import re,sys
# symbol + "NextWave" (exploration: live text) at lockup height 256
for name in sys.argv[1:]:
    s=open(f"{name}.svg").read()
    inner=re.search(r'</title>(.*)</svg>',s,re.S).group(1)
    out=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 256" width="900" height="256"><title>{name} lockup</title>
<g transform="translate(16 48) scale(0.625)">{inner}</g>
<text x="224" y="174" font-family="-apple-system, 'SF Pro Display', Inter, sans-serif" font-weight="600" font-size="132" letter-spacing="-5" fill="#000">NextWave</text></svg>'''
    open(f"{name.rsplit('-v',1)[0]}-lockup.svg","w").write(out)
