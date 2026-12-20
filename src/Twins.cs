using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Collections.Generic;
using System.Windows.Forms;
using System.IO;

namespace GameSet {
internal sealed class Twins : Form {
#if SOLO
    [STAThread] static void Main(){ Application.EnableVisualStyles(); Application.Run(new Twins()); }
#endif
    // Each shore has its own local coordinates, increasing toward the reflection.
    internal static readonly string[][] Maps={
        new[]{"...../...../.SoG./...../.....","...../...../.SoG./...../....."},
        new[]{"...../.ooG./.o.../.S.../.....","...../.ooG./.o.../.S.../....."},
        new[]{"...../...../SooG./...../.....","...../...../.SG../...../....."},
        new[]{"...../...../SooGo/...../.....","...../...../SoGo./...../....."},
        new[]{"...../.ooG./.o.../.S.../.....","...../...G./...o./.Soo./....."},
        new[]{"..G../..o../Soooo/....o/....o","....G/....o/Soooo/..o../..o.."},
        new[]{"...../..*../..o../.SoG./.....","...../..*../..o../.SoG./....."},
        new[]{"...../.*oo./...o./.SoG./.....","...../.ooG./.o.../.So*./....."},
        new[]{"*oo../..o../SoooG/o..o./oooo.","..ooG/..o.o/Soooo/..o../..oo*"},
        new[]{"..*../..o../GoooS/o.o../ooo..","Gooo./...o./Soooo/.o..o/.*ooo"},
        new[]{"*oooG/o...o/ooS.o/..o.o/..oo*","Goo.*/..o.o/..Soo/..o../*oooo"},
        new[]{"*.ooG/o.o.o/ooS.o/o...o/ooo*o","oo*oo/o...o/G.So./o.o../*oo.."}
    };
    internal struct Pair {
        public int a,b,light;
        public Pair(int x,int y,int z){a=x;b=y;light=z;}
    }
    internal string[] shore=new string[2];
    int[,] bits=new int[2,25];
    int[] need=new int[2];
    internal Pair state;
    Pair previous;
    Stack<Pair> past=new Stack<Pair>();
    int level,unlocked,hover=-1,dir=1;
    bool ending;
    readonly Timer timer=new Timer{Interval=25};
    readonly System.Diagnostics.Stopwatch time=System.Diagnostics.Stopwatch.StartNew();
    double moved=-10,won=-10,began;
    double T {get{return time.Elapsed.TotalSeconds;}}
    static string save=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"GameSet","twins.txt");
    public Twins() : this(save){}
    readonly string progress;
    internal Twins(string path){
        progress=path;
        Text="双生"; DoubleBuffered=true; BackColor=Color.FromArgb(5,19,28);
        ClientSize=new Size(1100,700); MinimumSize=new Size(620,430); StartPosition=FormStartPosition.CenterScreen;
        ResizeRedraw=true;
        try{unlocked=Math.Min(Maps.Length-1,Math.Max(0,int.Parse(File.ReadAllText(progress))));}catch{}
        Begin(unlocked);
        timer.Tick+=delegate{
            if(won>=0 && T-won>1.45 && !ending){
                if(level+1==Maps.Length)ending=true;
                else Begin(level+1);
            }
            Invalidate();
        };
        Shown+=delegate{timer.Start();};
        Disposed+=delegate{timer.Dispose();};
    }
    internal void Begin(int n){
        level=n; ending=false; past.Clear(); won=moved=-10; began=T; dir=1;
        if(n>unlocked){
            unlocked=n;

            try{Directory.CreateDirectory(Path.GetDirectoryName(progress)); File.WriteAllText(progress,n.ToString());}catch{}
        }
        int mask=1;
        for(int s=0;s<2;s++){
            shore[s]=Maps[n][s].Replace("/","");
            need[s]=0;
            for(int i=0;i<25;i++){
                bits[s,i]=0;
                if(shore[s][i]=='*'){bits[s,i]=mask;need[s]|=mask;mask*=2;}
            }
        }
        state=previous=new Pair(shore[0].IndexOf('S'),shore[1].IndexOf('S'),0);
    }
    static int[] delta={-1,1,-5,5};
    internal int Next(int s,int i,int d){
        int j=i+delta[d];
        return j<0||j>=25||(d<2&&j/5!=i/5)||shore[s][j]=='.'?i:j;
    }
    internal Pair Step(Pair p,int d){
        int a=Next(0,p.a,d),b=Next(1,p.b,d);
        return new Pair(a,b,p.light|bits[0,a]|bits[1,b]);
    }
    bool Open(int s,Pair p){return (p.light&need[s])==need[s];}
    internal bool Done(Pair p){return Open(0,p)&&Open(1,p)&&shore[0][p.a]=='G'&&shore[1][p.b]=='G';}
    void Swim(int d){
        if(won>=0)return;
        Pair q=Step(state,d);
        if(q.Equals(state))return;
        past.Push(state);previous=state;state=q;dir=d;moved=T;
        if(Done(q))won=T;
    }
    internal void Act(int h){
        if(h==4)Close();
        else if(h==5&&past.Count>0&&won<0){previous=state;state=past.Pop();dir^=1;moved=T;}
        else if(h==6)Begin(ending?0:level);
        else if(h>=10&&h<=10+unlocked)Begin(h-10);
        else if(h>=0&&h<4)Swim(h);
    }
    protected override bool ProcessCmdKey(ref Message m,Keys k){
        int d=Array.IndexOf(new[]{Keys.Left,Keys.Right,Keys.Up,Keys.Down,Keys.Escape,Keys.Z,Keys.R},k);
        if(d<0)return base.ProcessCmdKey(ref m,k);
        Act(d);return true;
    }
    float Zoom{get{return Math.Min(ClientSize.Width/1200f,ClientSize.Height/760f);}}
    static float X(int s,int i){return s==0?108+i%5*98:1092-i%5*98;}
    static float Y(int i){return 180+i/5*98;}
    static float DotX(int i){return 600+(i-(Maps.Length-1)*.5f)*36;}
    int Hit(MouseEventArgs e){
        float x=(e.X-ClientSize.Width*.5f)/Zoom+600,y=(e.Y-ClientSize.Height*.5f)/Zoom+380;
        if(Math.Abs(y-56)<29){
            if(Math.Abs(x-60)<29)return 4;
            if(Math.Abs(x-1060)<29&&past.Count>0&&won<0)return 5;
            if(Math.Abs(x-1140)<29)return 6;
        }
        if(Math.Abs(y-702)<19)for(int i=0;i<=unlocked;i++)if(Math.Abs(x-DotX(i))<17)return i+10;
        if(ending&&Math.Abs(x-600)<40&&Math.Abs(y-536)<40)return 6;
        if(won<0)for(int s=0;s<2;s++)for(int d=0;d<4;d++){
            int i=s==0?state.a:state.b,j=Next(s,i,d);
            if(i!=j&&Math.Pow(X(s,j)-x,2)+Math.Pow(Y(j)-y,2)<1600)return d;
        }
        return -1;
    }
    protected override void OnMouseMove(MouseEventArgs e){hover=Hit(e);Cursor=hover<0?Cursors.Default:Cursors.Hand;}
    protected override void OnMouseDown(MouseEventArgs e){Act(e.Button==MouseButtons.Right?5:Hit(e));hover=Hit(e);}
    static Color C(int rgb,int a=255){return Color.FromArgb(Math.Max(0,Math.Min(255,a)),Color.FromArgb(rgb));}
    static Color gold=C(0xffbe70),ice=C(0x69f5e0),milk=C(0xfff4d6);
    static void Circle(Graphics g,Color c,float x,float y,float r){
        using(var b=new SolidBrush(c))g.FillEllipse(b,x-r,y-r,2*r,2*r);
    }
    static void Ring(Graphics g,Color c,float x,float y,float r,float w=1){
        using(var p=new Pen(c,w))g.DrawEllipse(p,x-r,y-r,2*r,2*r);
    }
    static void Line(Graphics g,Color c,float x,float y,float u,float v,float w=1){
        using(var p=new Pen(c,w))g.DrawLine(p,x,y,u,v);
    }
    static void Glow(Graphics g,Color c,float x,float y,float r,int a){
        using(var path=new GraphicsPath()){
            path.AddEllipse(x-r,y-r,2*r,2*r);
            using(var b=new PathGradientBrush(path)){b.CenterColor=Color.FromArgb(a,c);b.SurroundColors=new[]{Color.FromArgb(0,c)};g.FillPath(b,path);}
        }
    }
    static void Petal(Graphics g,Color c,float w,float h){
        using(var p=new GraphicsPath())using(var b=new SolidBrush(c)){
            p.AddBezier(0,0,-w,-h*.4f,-w*.45f,-h*.72f,0,-h);
            p.AddBezier(0,-h,w*.45f,-h*.72f,w,-h*.4f,0,0);
            g.FillPath(b,p);
        }
    }
    static void Bloom(Graphics g,float x,float y,Color c,float scale){
        var a=g.Save();g.TranslateTransform(x,y);g.ScaleTransform(scale,scale);
        for(int i=0;i<8;i++){Petal(g,Color.FromArgb(150,c),14,31);g.RotateTransform(45);}
        g.RotateTransform(22.5f);
        for(int i=0;i<8;i++){Petal(g,Color.FromArgb(210,milk),8,20);g.RotateTransform(45);}
        Circle(g,C(0x153541),0,0,9);Ring(g,c,0,0,6,2);g.Restore(a);
    }
    void Fish(Graphics g,float x,float y,Color c,float angle,float scale){
        Glow(g,c,x,y,64,100);
        var a=g.Save();g.TranslateTransform(x,y);g.RotateTransform(angle);g.ScaleTransform(scale,scale);
        float wave=(float)Math.Sin(T*5)*6;
        for(int k=-1;k<=1;k+=2){
            var f=g.Save();g.TranslateTransform(-10,0);g.RotateTransform(-90+wave+k*20);Petal(g,Color.FromArgb(185,c),10,29);g.Restore(f);
            f=g.Save();g.TranslateTransform(5,k*5);g.RotateTransform(-90+k*48-wave);Petal(g,Color.FromArgb(165,c),8,18);g.Restore(f);
        }
        using(var p=new GraphicsPath()){
            p.AddBezier(-22,wave*.5f,4,-14,19,-12,21,0);p.AddBezier(21,0,19,12,4,14,-22,wave*.5f);
            using(var b=new LinearGradientBrush(new Point(-20,0),new Point(21,0),c,milk))g.FillPath(b,p);
        }
        Circle(g,c,5,0,6);Circle(g,c,-3,3,3);
        for(int k=-1;k<=1;k+=2)Circle(g,C(0x10313c),14,k*4,1.8f);
        g.Restore(a);
    }

    Bitmap pond;
    Bitmap Pond(){
        var bmp=new Bitmap(1200,760);
        using(var g=Graphics.FromImage(bmp)){
            g.SmoothingMode=SmoothingMode.AntiAlias;
            using(var b=new LinearGradientBrush(new Rectangle(0,0,1200,760),C(0x071626),C(0x103b43),90f))g.FillRectangle(b,0,0,1200,760);
            Glow(g,C(0x238597),600,260,560,105);
            var r=new Random(73);
            for(int i=0;i<780;i++){
                int x=r.Next(1200),y=r.Next(760);
                Line(g,C(0x93e9dc,r.Next(5,28)),x,y,x+r.Next(3,60),y);
            }
            for(int i=0;i<200;i++){
                int x=600+r.Next(-1,2)*r.Next(34),y=r.Next(108,653);
                float w=r.Next(2,22);
                Line(g,C(0xffe1a0,r.Next(6,55)),x-w,y,x+w,y);
            }
            for(int i=0;i<95;i++){
                float x=r.Next(1200),y=r.Next(2)==0?r.Next(617,830):r.Next(-70,122);
                if(Math.Abs(x-600)<238||y<100&&(x<150||x>980))continue;
                var a=g.Save();g.TranslateTransform(x,y);g.ScaleTransform(1,.66f);g.RotateTransform(r.Next(360));
                int z=r.Next(20,83);
                using(var b=new LinearGradientBrush(new Point(-z,0),new Point(z,0),C(0x061b29),C(r.Next(3)==0?0x21615c:0x103e46)))g.FillPie(b,-z,-z,z*2,z*2,12,336);
                for(int j=0;j<11;j++){g.RotateTransform(30);Line(g,C(0x81cfab,23),0,0,z*.9f,0);}
                g.Restore(a);
            }
            Glow(g,milk,600,68,95,90);Circle(g,milk,600,68,29);
            Ring(g,C(0xffeab4,130),600,68,36);
        }
        return bmp;
    }
    protected override void Dispose(bool disposing){if(disposing&&pond!=null)pond.Dispose();base.Dispose(disposing);}
    void DrawShore(Graphics g,int s,float t){
        Color c=s==0?gold:ice;
        int pos=s==0?state.a:state.b,old=s==0?previous.a:previous.b;
        for(int i=0;i<25;i++)if(shore[s][i]!='.'){
            for(int d=1;d<=3;d+=2){
                int j=Next(s,i,d);if(j==i)continue;
                Line(g,Color.FromArgb(32,c),X(s,i),Y(i),X(s,j),Y(j),6);
                Line(g,Color.FromArgb(152,c),X(s,i),Y(i),X(s,j),Y(j),1.6f);
            }
        }
        int goal=shore[s].IndexOf('G');
        for(int i=0;i<25;i++)if(shore[s][i]!='.'){
            float x=X(s,i),y=Y(i);
            bool near=false,hot=false;
            for(int d=0;d<4;d++)if(i!=pos&&Next(s,pos,d)==i){near=true;hot=hover==d;break;}
            Circle(g,C(0x0e303c),x,y,10);Ring(g,c,x,y,10,1.5f);
            Circle(g,near?milk:c,x,y,near?5:3);
            if(near){
                float f=(float)(T%1.8/1.8);
                Ring(g,Color.FromArgb((int)(170*(1-f)),c),x,y,12+18*f);
                Glow(g,c,x,y,34,85);
            }
            if(hot)Ring(g,milk,x,y,34,2);
            if(i==goal){
                bool open=Open(s,state);
                Glow(g,c,x,y,70,open?110:40);
                Ring(g,Color.FromArgb(125,c),x,y,37);
                if(open){
                    if(i==pos)Ring(g,milk,x,y,40,2);
                    Bloom(g,x,y,c,i==pos?1.18f:1);
                }else {
                    for(int k=-1;k<=1;k++){
                        var a=g.Save();g.TranslateTransform(x,y+13);g.RotateTransform(k*26);
                        Petal(g,Color.FromArgb(180,c),13,34);g.Restore(a);
                    }
                }
            }
            if(bits[s,i]!=0){
                bool got=(state.light&bits[s,i])!=0;
                if(!got||((previous.light&bits[s,i])==0&&T-moved<.85)){
                    float f=got?(float)((T-moved)/.85):0;
                    x+=(X(s,goal)-x)*f;y+=(Y(goal)-y)*f-45*(float)Math.Sin(f*Math.PI);
                    Glow(g,milk,x,y,40,160);
                    var a=g.Save();g.TranslateTransform(x,y);g.RotateTransform((float)T*28);
                    for(int k=0;k<4;k++){Petal(g,milk,7,20);g.RotateTransform(90);}g.Restore(a);
                }
            }
        }
        float fx=X(s,old)+(X(s,pos)-X(s,old))*t,fy=Y(old)+(Y(pos)-Y(old))*t;
        if(old!=pos&&T-moved<.62)Ring(g,Color.FromArgb((int)(150*(1-(T-moved)/.62)),c),X(s,old),Y(old),14+54*(float)(T-moved));
        if(old==pos&&T-moved<.32){
            float drift=9*(float)Math.Sin((T-moved)*Math.PI/.32);
            if(dir<2)fx+=drift*(s==dir?-1:1);else fy+=drift*(dir==2?-1:1);
            Ring(g,Color.FromArgb((int)(145*(1-(T-moved)/.32)),c),fx,fy,23+drift);
        }
        Fish(g,fx,fy+2*(float)Math.Sin(T*3),c,dir<2?((s==0)==(dir==1)?0:180):dir==2?-90:90,1);
    }
    void DrawIcon(Graphics g,int h,float x,float y){
        Color c=h==5&&(past.Count==0||won>=0)?C(0x52727a):milk;
        Circle(g,C(0x092032,195),x,y,24);Ring(g,hover==h?milk:Color.FromArgb(90,c),x,y,24);
        using(var p=new Pen(c,2)){
            if(h==4)g.DrawLines(p,new[]{new PointF(x+4,y-9),new PointF(x-5,y),new PointF(x+4,y+9)});
            else{
                g.DrawArc(p,x-10,y-9,20,19,h==6?190:300,h==6?275:162);
                if(h==5)g.DrawLine(p,x-10,y,x-10,y+6);
                var a=g.Save();g.TranslateTransform(x,y);if(h==6)g.RotateTransform(55);
                g.DrawLines(p,new[]{new PointF(-16,0),new PointF(-10,6),new PointF(-4,0)});g.Restore(a);
            }
        }
    }
    protected override void OnPaint(PaintEventArgs e){
        if(Zoom<=0)return;
        var g=e.Graphics;g.TranslateTransform(ClientSize.Width*.5f,ClientSize.Height*.5f);g.ScaleTransform(Zoom,Zoom);g.TranslateTransform(-600,-380);
        g.SmoothingMode=SmoothingMode.AntiAlias;
        if(pond==null)pond=Pond();
        g.DrawImage(pond,0,0,1200,760);
        for(int i=0;i<84;i++){
            float x=(float)(i*317%1180+10+9*Math.Sin(T+i)),y=(float)((i*73+760-T*4%760)%760);
            Circle(g,C(0xffefae,(int)(100+90*Math.Sin(i+T*2))),x,y,i%3==0?2:1);
        }
        if(!ending){
            float t=(float)Math.Min(1,(T-moved)*5);t=t*t*(3-2*t);
            DrawShore(g,0,t);DrawShore(g,1,t);
            if(won>=0)for(int s=0;s<2;s++)Ring(g,Color.FromArgb((int)(200*Math.Max(0,1-(T-won)/1.45)),milk),X(s,s==0?state.a:state.b),Y(s==0?state.a:state.b),40+120*(float)(T-won),2);
        }else{
            Glow(g,milk,600,350,245,98);Bloom(g,600,350,milk,2);
            for(int s=0;s<2;s++){
                double a=T*.8+s*Math.PI;
                Fish(g,600+154*(float)Math.Cos(a),350+154*(float)Math.Sin(a),s==0?gold:ice,90+(float)(a*180/Math.PI),1.7f);
            }
            DrawIcon(g,6,600,536);
        }
        DrawIcon(g,4,60,56);DrawIcon(g,5,1060,56);DrawIcon(g,6,1140,56);
        for(int i=0;i<Maps.Length;i++){
            float x=DotX(i);
            Circle(g,i<=unlocked?milk:C(0x52747a),x,702,i==level?5:3);
            if(i==level||hover==10+i)Ring(g,milk,x,702,11);
        }
        double fade=Math.Max(1-(T-began)*2,won>=0&&!ending&&level<Maps.Length-1?(T-won-1)*2:0);
        if(fade>0)using(var b=new SolidBrush(C(0x081b27,(int)(fade*255))))g.FillRectangle(b,0,0,1200,760);
    }
}
}





