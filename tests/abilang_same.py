# Runs the same programs through the real Python AbiLang and the browser copy, and compares every answer.
import sys,os,io,json,random,subprocess,glob,contextlib,builtins
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'real'));sys.dont_write_bytecode=True
from abilang.lexer import Lexer
from abilang.parser import Parser
from abilang.interpreter import Interpreter
from abilang.errors import FahError
rd=lambda f:(lambda b:b.decode('utf-16' if b[:2] in(b'\xff\xfe',b'\xfe\xff') else 'utf-8-sig'))(open(f,'rb').read())
P=[rd(f) for f in sorted(glob.glob(os.path.join(H,'real','*.abi')))]
P+=['FLEX 10 / 2','FLEX 7 / 3','FLEX 1/3*3','FLEX W + W','FLEX "ha" * 3','FLEX 3 * "ha"','FLEX "a" + 1','FLEX 1 + "a"','FLEX "a" < 1','FLEX "a" < "b"','FLEX W == 1','FLEX "1" == 1','FLEX y','FLEX 5 / 0','FLEX W / L','x','x(','FLEX (1+2)*3','FLEX 1 +','FLEX "abc','FLEX 3 ! 4','FLEX 3 @ 4','COOK W = 3','CHEF f() FLEX 1 DONE FLEX f()','CHEF f(a) SERVE a DONE f()','CHEF f(a,b) SERVE a-b DONE FLEX f(9,4)','BET W FLEX 1','GG','FLEX 1 SUS note\nFLEX 2','FLEX 1/100000','FLEX 100000000000000000000/1','FLEX 99999999999*99999999999','FLEX 2 == 2.','FLEX 0/5','FLEX 0-3','COOK a = CHAT("n? ") FLEX a + "!"','FLEX CHAT()','SERVE 4','COOK x = 5 CHEF g() COOK x = 9 SERVE x DONE FLEX g() FLEX x','FLEX 1 < 2 < 3','FLEX "é" + "✓"','FLEX "a"-"b"','FLEX "a"/2','FLEX "a"*"b"','FLEX 1/2*"a"','FLEX 1/2+1','FLEX 6/2 == 3','BET 0 FLEX 1 HOLDUP "" FLEX 2 NAH FLEX 3 FRFR','','FLEX constructor','FLEX toString','CHEF toString() SERVE 1 DONE FLEX toString()','FLEX "a\nb" FLEX zz']
r=random.Random(5);A=['1','0','12','"hi"','""','W','L','x','(1','f(2)','3)','7/2']
for _ in range(1500):   # random lines, many of them wrong on purpose
    s='COOK x = %s\nCHEF f(a) SERVE a %s x DONE\n'%(r.choice(['4','"k"','W','5/2']),r.choice('+-*/'))
    for _ in range(r.randint(1,4)):
        e=r.choice(A)
        for _ in range(r.randint(0,3)):e+=' '+r.choice(['+','-','*','/','==','!=','<','>','<=','>='])+' '+r.choice(A)
        s+=r.choice(['FLEX %s','FLEX %s','COOK x = %s','BET %s FLEX 1 NAH FLEX 0 FRFR','LOCKIN %s == 99 GG','%s','HOLDUP %s'])%e+'\n'
    P.append(s)
def real(src):
    buf=io.StringIO();ans=iter(['Abi','ok']*9);old=builtins.input;builtins.input=lambda p='':next(ans);err=None
    try:
        with contextlib.redirect_stdout(buf):
            try:Interpreter().interpret(Parser(Lexer(src).tokenize()).parse())
            except FahError as e:err=str(e)
            except Exception as e:err='PY '+type(e).__name__
    finally:builtins.input=old
    return [buf.getvalue(),err]
js='''import{AbiLang,Fah}from"./site/abilang.js";let s="";for await(const d of process.stdin)s+=d;const R=JSON.parse(s).map(p=>{let o="",e=null,n=0;try{const g=new AbiLang().run(p);let r=g.next();while(!r.done){if("flex"in r.value){o+=r.value.flex+"\\n";r=g.next()}else r=g.next(["Abi","ok"][n++%2])}}catch(x){e=x instanceof Fah?x.message:"JS "+x}return[o,e]});console.log(JSON.stringify(R))'''
out=subprocess.run(['node','--input-type=module','-e',js],input=json.dumps(P),capture_output=True,text=True,encoding='utf-8',cwd=os.path.dirname(H))
if out.returncode:sys.exit(out.stderr)
J=json.loads(out.stdout);bad=[(p,a,b) for p,a,b in ((p,real(p),b) for p,b in zip(P,J)) if a!=b]
print(len(P),'programs,',len(bad),'different');
for b in bad[:8]:print(ascii(b))
