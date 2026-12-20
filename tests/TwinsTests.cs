using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;
namespace GameSet {
class TwinsTests {
    [STAThread] static void Main(){
        string path=System.IO.Path.GetTempFileName();
        try{
        using(var game=new Twins(path)){
            game.Begin(0);
            var start=game.state;
            game.Act(1);
            if(start.Equals(game.state))throw new Exception("Move");
            game.Act(5);
            if(!start.Equals(game.state))throw new Exception("Undo");
            game.ClientSize=new Size(1200,760);
            for(int i=0;i<Twins.Maps.Length;i++){
                game.Begin(i);
                var q=new Queue<Twins.Pair>();
                var depth=new Dictionary<Twins.Pair,int>();
                q.Enqueue(game.state);depth[game.state]=0;
                int best=-1;
                while(q.Count>0){
                    var p=q.Dequeue();
                    if(game.Done(p)){best=depth[p];break;}
                    for(int d=0;d<4;d++){
                        var next=game.Step(p,d);
                        if(!depth.ContainsKey(next)){depth[next]=depth[p]+1;q.Enqueue(next);}
                    }
                }
                Console.WriteLine("{0}  {1}",i+1,best);
                if(best<=0)throw new Exception("Unsolvable");
                if(i==0||i==10){
                    System.Threading.Thread.Sleep(540);
                    using(var bmp=new Bitmap(1200,760)){
                        game.FormBorderStyle=FormBorderStyle.None;
                        game.ClientSize=bmp.Size;
                        game.DrawToBitmap(bmp,game.ClientRectangle);
                        bmp.Save("screenshots/twins"+i+".png");
                    }
                }
            }
        }
        using(var resume=new Twins(path)){
            if(resume.shore[0]!=Twins.Maps[Twins.Maps.Length-1][0].Replace("/",""))throw new Exception("Resume");
        }
        }finally{System.IO.File.Delete(path);}
    }
}
}


