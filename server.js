
const express=require('express');
const path=require('path');
const crypto=require('crypto');
const app=express();
const rooms=new Map();
app.use(express.json());
app.use(express.static(path.join(__dirname,'public')));
const code=()=>crypto.randomBytes(3).toString('hex').toUpperCase();
app.post('/api/rooms',(req,res)=>{
 let c=code(); while(rooms.has(c)) c=code();
 const game=['auction','five','deal','blind'].includes(req.body.game)?req.body.game:'auction';
 rooms.set(c,{code:c,game,createdAt:Date.now(),players:1});
 res.json({code:c,game,players:1});
});
app.post('/api/rooms/:code/join',(req,res)=>{
 const room=rooms.get(String(req.params.code).toUpperCase());
 if(!room)return res.status(404).json({error:'كود الغرفة غير موجود'});
 if(room.players>=2)return res.status(409).json({error:'الغرفة ممتلئة'});
 room.players=2; res.json({ok:true,code:room.code,game:room.game,players:2});
});
app.get('/api/health',(req,res)=>res.json({ok:true,rooms:rooms.size}));
setInterval(()=>{const now=Date.now();for(const [c,r] of rooms)if(now-r.createdAt>86400000)rooms.delete(c)},3600000);
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
const port=process.env.PORT||3000;
app.listen(port,()=>console.log('R2 GAMES running on '+port));
