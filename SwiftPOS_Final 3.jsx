import { useState, useCallback } from "react";
import {
  ShoppingCart, Package, BarChart2, Users, LogOut, Plus, Minus, Trash2,
  Search, X, TrendingUp, DollarSign, ShoppingBag, Home, Edit2, UserPlus,
  AlertTriangle, Check, Settings, RefreshCw, FileText, Tag, Lock, Crown,
  ChevronRight, Shield, ArrowDownCircle, CheckCircle, ArrowLeftRight,
  Truck, GitBranch, Timer, CreditCard, Phone, ArrowLeft
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const CATS=["All","Food","Beverages","Electronics","Clothing","Pharmacy"];
const EXP_CATS=["Operations","Payroll","Utilities","Inventory","Marketing","Other"];
const PC=["#7c3aed","#2563eb","#db2777","#d97706","#059669","#0891b2"];
const ksh=n=>`KSh ${Number(n||0).toLocaleString()}`;
const today=()=>new Date().toISOString().split("T")[0];
const EMPTY_SHIFT={open:false,cashier:"",at:null,float:0,sales:0,txns:0};

const exportCSV=(rows,filename)=>{
  if(!rows||!rows.length){return;}
  const hdrs=Object.keys(rows[0]);
  const lines=[hdrs.join(","),...rows.map(r=>hdrs.map(h=>`"${String(r[h]??'').replace(/"/g,'""')}"`).join(","))];
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/csv"}));
  a.download=filename+".csv";a.click();
};


const PLANS={
  basic:{id:"basic",name:"Basic",price:"Free",color:"#64748b",
    features:["POS & Checkout","Up to 50 products","Basic Dashboard","Cash & M-Pesa only","Single user","Receipt printing"]},
  premium:{id:"premium",name:"Premium",price:"KSh 2,999/mo",color:"#7c3aed",
    features:["Everything in Basic","Unlimited products & users","Advanced analytics","Customer CRM & loyalty","Supplier management","Expense tracking","Returns & refunds","Stock adjustments","Card payments","VAT & tax","Vouchers & discounts","Branch management","Shift management","P&L reports","Role-based access","Priority support"]},
};

const SEED={
  products:[
    {id:1,name:"White Rice (1kg)",sku:"FD-001",category:"Food",price:120,stock:50,supplier:"Kenya Food Distributors"},
    {id:2,name:"Cooking Oil (1L)",sku:"FD-002",category:"Food",price:250,stock:30,supplier:"Kenya Food Distributors"},
    {id:3,name:"Bread Loaf",sku:"FD-003",category:"Food",price:65,stock:3,supplier:""},
    {id:4,name:"Coca Cola (500ml)",sku:"BV-001",category:"Beverages",price:70,stock:60,supplier:"Beverage Masters"},
    {id:5,name:"Water (1L)",sku:"BV-002",category:"Beverages",price:40,stock:100,supplier:"Beverage Masters"},
    {id:6,name:"Earphones",sku:"EL-001",category:"Electronics",price:850,stock:15,supplier:"TechHub"},
    {id:7,name:"USB Cable",sku:"EL-002",category:"Electronics",price:350,stock:25,supplier:"TechHub"},
    {id:8,name:"Panadol (24s)",sku:"PH-001",category:"Pharmacy",price:95,stock:45,supplier:""},
    {id:9,name:"Hand Sanitizer",sku:"PH-002",category:"Pharmacy",price:180,stock:2,supplier:""},
    {id:10,name:"T-Shirt (M)",sku:"CL-001",category:"Clothing",price:600,stock:18,supplier:""},
  ],
  customers:[
    {id:1,name:"Alice Wanjiku",phone:"0712345678",email:"alice@email.com",total_spent:3635,visits:4,loyalty_points:36},
    {id:2,name:"Bob Kamau",phone:"0723456789",email:"bob@email.com",total_spent:890,visits:1,loyalty_points:8},
    {id:3,name:"Carol Akinyi",phone:"0734567890",email:"carol@email.com",total_spent:1780,visits:3,loyalty_points:17},
  ],
  orders:[
    {id:"ORD-0001",cashier:"Admin User",customer:"Alice Wanjiku",cid:1,total:3635,method:"M-Pesa",date:"2026-05-27",returned:false,discount:0,tax:0,
      items:[{pid:1,name:"White Rice (1kg)",qty:5,price:120},{pid:2,name:"Cooking Oil (1L)",qty:7,price:250}]},
    {id:"ORD-0002",cashier:"John Cashier",customer:"Walk-in",cid:null,total:2100,method:"Cash",date:"2026-05-28",returned:false,discount:200,tax:0,
      items:[{pid:6,name:"Earphones",qty:2,price:850},{pid:7,name:"USB Cable",qty:1,price:350}]},
    {id:"ORD-0003",cashier:"Jane Manager",customer:"Bob Kamau",cid:2,total:890,method:"Card",date:today(),returned:false,discount:0,tax:0,
      items:[{pid:8,name:"Panadol (24s)",qty:3,price:95},{pid:9,name:"Hand Sanitizer",qty:3,price:180}]},
  ],
  expenses:[
    {id:1,desc:"Monthly Rent",amount:25000,cat:"Operations",date:"2026-05-01",by:"Admin"},
    {id:2,desc:"Staff Salaries",amount:60000,cat:"Payroll",date:"2026-05-28",by:"Admin"},
    {id:3,desc:"Electricity",amount:4500,cat:"Utilities",date:"2026-05-25",by:"Manager"},
  ],
  suppliers:[
    {id:1,name:"Kenya Food Distributors",contact:"0711111111",email:"kfd@email.com",cat:"Food",status:"active",balance:0},
    {id:2,name:"TechHub Wholesalers",contact:"0722222222",email:"techhub@email.com",cat:"Electronics",status:"active",balance:5000},
    {id:3,name:"Beverage Masters",contact:"0733333333",email:"bev@email.com",cat:"Beverages",status:"active",balance:0},
  ],
  branches:[
    {id:1,name:"Main Branch",location:"Nairobi CBD",phone:"+254 700 000001",manager:"Jane Manager",status:"active",main:true},
    {id:2,name:"Westlands Branch",location:"Westlands, Nairobi",phone:"+254 700 000002",manager:"John Cashier",status:"active",main:false},
    {id:3,name:"Mombasa Branch",location:"Mombasa Town",phone:"+254 700 000003",manager:"",status:"inactive",main:false},
  ],
  vouchers:[
    {id:1,code:"WELCOME10",type:"percent",value:10,minOrder:0,uses:0,maxUses:100,active:true,expiry:"2026-12-31"},
    {id:2,code:"SAVE500",type:"fixed",value:500,minOrder:2000,uses:3,maxUses:50,active:true,expiry:"2026-12-31"},
  ],
  users:[
    {id:1,name:"Admin User",username:"admin",role:"admin",status:"active"},
    {id:2,name:"Jane Manager",username:"manager",role:"manager",status:"active"},
    {id:3,name:"John Cashier",username:"cashier",role:"cashier",status:"active"},
  ],
  settings:{bname:"SwiftPOS Store",address:"Nairobi, Kenya",phone:"+254 700 000000",taxRate:16,taxOn:true,footer:"Thank you for shopping with us!"},
};

const S={
  card:{background:"#fff",borderRadius:12,padding:18,boxShadow:"0 1px 3px rgba(0,0,0,.06)"},
  btn:(bg,fg="#fff")=>({background:bg,color:fg,border:"none",borderRadius:8,padding:"8px 16px",cursor:"pointer",fontWeight:600,fontSize:13,display:"inline-flex",alignItems:"center",gap:5,whiteSpace:"nowrap"}),
  inp:{border:"1.5px solid #e2e8f0",borderRadius:8,padding:"8px 12px",fontSize:13,width:"100%",outline:"none",background:"#fff",fontFamily:"inherit"},
  th:{textAlign:"left",padding:"9px 12px",color:"#64748b",fontWeight:600,fontSize:11,textTransform:"uppercase",letterSpacing:.4},
  td:{padding:"10px 12px",fontSize:13},
};

const Spin=({size=16})=><div style={{width:size,height:size,border:"2px solid #e2e8f0",borderTop:"2px solid #7c3aed",borderRadius:"50%",animation:"spin .7s linear infinite",flexShrink:0}}/>;

function Toasts({list}){
  return <div style={{position:"fixed",top:12,right:12,zIndex:9999,display:"flex",flexDirection:"column",gap:6,pointerEvents:"none"}}>
    {list.map(t=><div key={t.id} style={{padding:"9px 14px",borderRadius:9,fontSize:13,fontWeight:600,boxShadow:"0 4px 12px rgba(0,0,0,.12)",
      background:t.type==="ok"?"#f0fdf4":t.type==="err"?"#fef2f2":t.type==="warn"?"#fffbeb":"#eff6ff",
      color:t.type==="ok"?"#166534":t.type==="err"?"#991b1b":t.type==="warn"?"#92400e":"#1e40af",
      border:`1px solid ${t.type==="ok"?"#bbf7d0":t.type==="err"?"#fecaca":t.type==="warn"?"#fde68a":"#bfdbfe"}`}}>{t.msg}</div>)}
  </div>;
}

function Modal({w=420,children,onClose}){
  return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16}}
    onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div style={{background:"#fff",borderRadius:18,padding:28,width:w,maxHeight:"88vh",overflowY:"auto",boxShadow:"0 24px 60px rgba(0,0,0,.25)"}}>{children}</div>
  </div>;
}

const MH=({title,onClose})=><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
  <h3 style={{margin:0,fontWeight:700,fontSize:16}}>{title}</h3>
  <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:"#94a3b8"}}><X size={18}/></button>
</div>;

const FLD=({label,value,onChange,type="text",opts,ph=""})=><div style={{marginBottom:13}}>
  <label style={{fontSize:12,fontWeight:600,color:"#374151",display:"block",marginBottom:4}}>{label}</label>
  {opts?<select value={value} onChange={e=>onChange(e.target.value)} style={S.inp}>{opts.map(o=><option key={o}>{o}</option>)}</select>
  :<input type={type} value={value} onChange={e=>onChange(e.target.value)} style={S.inp} placeholder={ph}/>}
</div>;

const SCrd=({label,val,Icon,color,sub,locked})=><div style={{...S.card,display:"flex",alignItems:"center",gap:14,position:"relative",overflow:"hidden"}}>
  {locked&&<div style={{position:"absolute",inset:0,background:"rgba(255,255,255,.9)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:2,borderRadius:12}}><Lock size={16} color="#7c3aed"/></div>}
  <div style={{background:color+"18",padding:12,borderRadius:10,flexShrink:0}}><Icon size={20} color={color}/></div>
  <div><div style={{fontSize:11,color:"#64748b",marginBottom:2}}>{label}</div><div style={{fontSize:19,fontWeight:800,color:"#1e293b"}}>{val}</div>{sub&&<div style={{fontSize:11,color:"#94a3b8",marginTop:1}}>{sub}</div>}</div>
</div>;

const Wall=({feature,onUpgrade})=><div style={{padding:24}}>
  <div style={{background:"linear-gradient(135deg,#7c3aed,#2563eb)",borderRadius:16,padding:"36px 32px",textAlign:"center",color:"#fff"}}>
    <Crown size={34} style={{marginBottom:12,opacity:.9}}/>
    <h3 style={{margin:"0 0 8px",fontSize:19,fontWeight:800}}>{feature} — Premium Feature</h3>
    <p style={{margin:"0 0 6px",opacity:.85,fontSize:14}}>Upgrade to unlock this and 15+ advanced features.</p>
    <p style={{margin:"0 0 20px",opacity:.65,fontSize:13}}>KSh 2,999/month · Cancel anytime</p>
    <button onClick={onUpgrade} style={{...S.btn("#fff","#7c3aed"),padding:"11px 26px",fontSize:14}}><Crown size={15}/>Upgrade to Premium</button>
  </div>
</div>;

const Empty=({Icon,msg})=><div style={{textAlign:"center",padding:"40px 0",color:"#94a3b8"}}>
  <Icon size={36} style={{opacity:.2,marginBottom:8}}/><p style={{margin:0,fontSize:13}}>{msg}</p>
</div>;

const rBadge=r=>{const col={admin:"#dc2626",manager:"#2563eb",cashier:"#059669"}[r]||"#64748b";
  return <span style={{background:col+"1a",color:col,padding:"2px 8px",borderRadius:99,fontSize:11,fontWeight:700,textTransform:"capitalize"}}>{r}</span>;};

const sBadge=s=>{
  if(!s) return <span style={{background:"#fef2f2",color:"#dc2626",padding:"2px 8px",borderRadius:99,fontSize:11,fontWeight:600}}>Out of Stock</span>;
  if(s<=5) return <span style={{background:"#fffbeb",color:"#d97706",padding:"2px 8px",borderRadius:99,fontSize:11,fontWeight:600}}>Low Stock</span>;
  return <span style={{background:"#f0fdf4",color:"#16a34a",padding:"2px 8px",borderRadius:99,fontSize:11,fontWeight:600}}>In Stock</span>;
};

function PayPage({onDone,onBack}){
  const [method,setMethod]=useState("mpesa");
  const [phone,setPhone]=useState(""),[ cn,setCn]=useState(""),[ nm,setNm]=useState(""),[ ex,setEx]=useState(""),[ cv,setCv]=useState("");
  const [step,setStep]=useState("form"),[ err,setErr]=useState("");
  const validate=()=>{
    if(method==="mpesa"){if(phone.replace(/\D/g,"").length<9){setErr("Enter a valid M-Pesa number");return false;}}
    else{if(cn.replace(/\s/g,"").length<16){setErr("Enter valid 16-digit card number");return false;}
      if(!nm.trim()){setErr("Enter name on card");return false;}
      if(!ex.trim()||cv.length<3){setErr("Enter expiry and CVV");return false;}}
    return true;
  };
  const pay=()=>{setErr("");if(!validate())return;setStep("processing");setTimeout(()=>setStep("success"),2500);};
  const fmtCard=v=>v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  if(step==="processing")return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#1e1b4b,#4c1d95)",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{background:"#fff",borderRadius:20,padding:40,textAlign:"center",width:360,boxShadow:"0 24px 60px rgba(0,0,0,.3)"}}>
        <div style={{display:"flex",justifyContent:"center",marginBottom:20}}><Spin size={44}/></div>
        <h3 style={{margin:"0 0 8px",fontWeight:800}}>Processing payment…</h3>
        <p style={{color:"#64748b",fontSize:14,margin:0}}>{method==="mpesa"?`M-Pesa prompt sent to ${phone}`:"Verifying card securely…"}</p>
      </div>
    </div>
  );
  if(step==="success")return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#1e1b4b,#4c1d95)",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{background:"#fff",borderRadius:20,padding:36,textAlign:"center",width:"100%",maxWidth:420,boxShadow:"0 24px 60px rgba(0,0,0,.3)"}}>
        <div style={{width:64,height:64,borderRadius:"50%",background:"linear-gradient(135deg,#7c3aed,#2563eb)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}><CheckCircle size={32} color="#fff"/></div>
        <h2 style={{margin:"0 0 6px",fontWeight:900,fontSize:21}}>Payment Successful!</h2>
        <p style={{color:"#64748b",fontSize:13,margin:"0 0 20px"}}>KSh 2,999 charged · Premium is now active</p>
        <div style={{background:"#f5f3ff",borderRadius:12,padding:16,marginBottom:20,textAlign:"left"}}>
          <div style={{fontWeight:700,fontSize:13,color:"#4c1d95",marginBottom:10}}>Features unlocked</div>
          {["Advanced Analytics & P&L","Customer CRM & Loyalty","Suppliers & Branch Management","Vouchers, Returns & Stock Adjustments","Shift Management & Card Payments","Role-Based Access Control"].map((f,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,fontSize:13,color:"#374151",marginBottom:6}}><Check size={13} color="#7c3aed"/>{f}</div>
          ))}
        </div>
        <button onClick={onDone} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:13,fontSize:14,borderRadius:10}}>Continue to Login <ChevronRight size={16}/></button>
      </div>
    </div>
  );
  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#1e1b4b,#4c1d95)",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{width:"100%",maxWidth:460}}>
        <button onClick={onBack} style={{background:"rgba(255,255,255,.15)",border:"none",color:"#fff",borderRadius:8,padding:"7px 14px",cursor:"pointer",fontWeight:600,fontSize:13,display:"inline-flex",alignItems:"center",gap:6,marginBottom:18}}><ArrowLeft size={14}/>Back</button>
        <div style={{background:"rgba(255,255,255,.12)",borderRadius:14,padding:18,marginBottom:18,border:"1px solid rgba(255,255,255,.2)",display:"flex",alignItems:"center",gap:14}}>
          <Crown size={22} color="#fff"/>
          <div style={{flex:1}}><div style={{fontWeight:800,fontSize:15,color:"#fff"}}>SwiftPOS Premium</div><div style={{fontSize:12,color:"rgba(255,255,255,.7)"}}>Monthly · Auto-renews</div></div>
          <div style={{fontWeight:900,fontSize:19,color:"#fff"}}>KSh 2,999<span style={{fontSize:12,fontWeight:400,opacity:.7}}>/mo</span></div>
        </div>
        <div style={{background:"#fff",borderRadius:18,padding:26,boxShadow:"0 24px 60px rgba(0,0,0,.3)"}}>
          <h3 style={{margin:"0 0 18px",fontWeight:800,fontSize:17}}>Choose Payment Method</h3>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
            {[["mpesa","M-Pesa",Phone,"#059669"],["card","Card",CreditCard,"#2563eb"]].map(([id,label,Icon,col])=>(
              <button key={id} onClick={()=>{setMethod(id);setErr("");}} style={{padding:"11px",borderRadius:10,border:`2px solid ${method===id?col:"#e2e8f0"}`,cursor:"pointer",background:method===id?col+"12":"#fff",display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                <Icon size={19} color={method===id?col:"#94a3b8"}/><span style={{fontSize:13,fontWeight:700,color:method===id?col:"#64748b"}}>{label}</span>
              </button>
            ))}
          </div>
          {method==="mpesa"?(
            <div>
              <div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:9,padding:11,marginBottom:14,fontSize:13,color:"#166534",display:"flex",gap:8,alignItems:"flex-start"}}>
                <Phone size={14} style={{flexShrink:0,marginTop:2}}/><span>You'll receive an M-Pesa push notification. Enter your PIN to confirm.</span>
              </div>
              <FLD label="M-Pesa Phone Number *" value={phone} onChange={setPhone} ph="e.g. 0712 345 678"/>
            </div>
          ):(
            <div>
              <FLD label="Card Number *" value={cn} onChange={v=>setCn(fmtCard(v))} ph="0000 0000 0000 0000"/>
              <FLD label="Name on Card *" value={nm} onChange={setNm} ph="JOHN DOE"/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                <FLD label="Expiry (MM/YY) *" value={ex} onChange={setEx} ph="MM/YY"/>
                <FLD label="CVV *" value={cv} onChange={v=>setCv(v.replace(/\D/g,"").slice(0,4))} ph="123"/>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#94a3b8",marginBottom:2}}><Lock size={11}/>SSL 256-bit encrypted</div>
            </div>
          )}
          {err&&<div style={{background:"#fef2f2",color:"#991b1b",padding:"9px 12px",borderRadius:8,fontSize:13,fontWeight:600,marginTop:10}}>{err}</div>}
          <button onClick={pay} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:13,fontSize:14,borderRadius:10,marginTop:14}}>
            {method==="mpesa"?<><Phone size={15}/>Pay KSh 2,999 via M-Pesa</>:<><CreditCard size={15}/>Pay KSh 2,999 via Card</>}
          </button>
          <p style={{textAlign:"center",marginTop:12,fontSize:12,color:"#94a3b8"}}>Cancel anytime. No hidden charges.</p>
        </div>
      </div>
    </div>
  );
}

function UpgradeModal({onDone,onClose}){
  const [method,setMethod]=useState("mpesa");
  const [phone,setPhone]=useState(""),[ cn,setCn]=useState(""),[ nm,setNm]=useState(""),[ ex,setEx]=useState(""),[ cv,setCv]=useState("");
  const [step,setStep]=useState("form"),[ err,setErr]=useState("");
  const validate=()=>{
    if(method==="mpesa"){if(phone.replace(/\D/g,"").length<9){setErr("Enter valid M-Pesa number");return false;}}
    else{if(cn.replace(/\s/g,"").length<16){setErr("Enter valid card number");return false;}if(!nm.trim()||!ex.trim()||cv.length<3){setErr("Fill in all card details");return false;}}
    return true;
  };
  const pay=()=>{setErr("");if(!validate())return;setStep("processing");setTimeout(()=>setStep("success"),2500);};
  const fmtCard=v=>v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  if(step==="processing")return<Modal w={380} onClose={onClose}><div style={{textAlign:"center",padding:"20px 0"}}><div style={{display:"flex",justifyContent:"center",marginBottom:20}}><Spin size={44}/></div><h3 style={{margin:"0 0 8px",fontWeight:800}}>Processing…</h3><p style={{color:"#64748b",fontSize:13}}>{method==="mpesa"?`M-Pesa prompt sent to ${phone}`:"Verifying card…"}</p></div></Modal>;
  if(step==="success")return(
    <Modal w={420} onClose={onDone}>
      <div style={{textAlign:"center",padding:"10px 0"}}>
        <div style={{width:60,height:60,borderRadius:"50%",background:"linear-gradient(135deg,#7c3aed,#2563eb)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}><CheckCircle size={30} color="#fff"/></div>
        <h2 style={{margin:"0 0 6px",fontWeight:900,fontSize:20}}>Upgrade Successful!</h2>
        <p style={{color:"#64748b",fontSize:13,margin:"0 0 18px"}}>KSh 2,999 charged · Premium is now active</p>
        <div style={{background:"#f5f3ff",borderRadius:12,padding:14,marginBottom:18,textAlign:"left"}}>
          {["Advanced Analytics & P&L","Customer CRM & Loyalty","Suppliers, Branches & Vouchers","Returns, Shifts & Stock Adjustments","Role-Based Access Control"].map((f,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,fontSize:13,color:"#374151",marginBottom:6}}><Check size={13} color="#7c3aed"/>{f}</div>
          ))}
        </div>
        <button onClick={onDone} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:12,fontSize:14}}>Enjoy Premium <ChevronRight size={15}/></button>
      </div>
    </Modal>
  );
  return(
    <Modal w={460} onClose={onClose}>
      <MH title="Upgrade to Premium" onClose={onClose}/>
      <div style={{background:"linear-gradient(135deg,#7c3aed,#2563eb)",borderRadius:11,padding:"13px 16px",marginBottom:20,display:"flex",alignItems:"center",gap:12}}>
        <Crown size={18} color="#fff"/>
        <div style={{flex:1}}><div style={{fontWeight:700,fontSize:13,color:"#fff"}}>SwiftPOS Premium</div><div style={{fontSize:12,color:"rgba(255,255,255,.75)"}}>16 features · Monthly</div></div>
        <div style={{fontWeight:900,fontSize:17,color:"#fff"}}>KSh 2,999<span style={{fontSize:12,fontWeight:400,opacity:.8}}>/mo</span></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
        {[["mpesa","M-Pesa",Phone,"#059669"],["card","Card",CreditCard,"#2563eb"]].map(([id,label,Icon,col])=>(
          <button key={id} onClick={()=>{setMethod(id);setErr("");}} style={{padding:"10px",borderRadius:10,border:`2px solid ${method===id?col:"#e2e8f0"}`,cursor:"pointer",background:method===id?col+"12":"#fff",display:"flex",alignItems:"center",justifyContent:"center",gap:7}}>
            <Icon size={16} color={method===id?col:"#94a3b8"}/><span style={{fontSize:13,fontWeight:700,color:method===id?col:"#64748b"}}>{label}</span>
          </button>
        ))}
      </div>
      {method==="mpesa"?(
        <div><div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:9,padding:10,marginBottom:13,fontSize:13,color:"#166534",display:"flex",gap:7,alignItems:"flex-start"}}><Phone size={14} style={{flexShrink:0,marginTop:1}}/><span>You'll receive an M-Pesa push notification to confirm.</span></div>
        <FLD label="M-Pesa Phone Number *" value={phone} onChange={setPhone} ph="e.g. 0712 345 678"/></div>
      ):(
        <div><FLD label="Card Number *" value={cn} onChange={v=>setCn(fmtCard(v))} ph="0000 0000 0000 0000"/>
        <FLD label="Name on Card *" value={nm} onChange={setNm} ph="JOHN DOE"/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}><FLD label="Expiry (MM/YY) *" value={ex} onChange={setEx} ph="MM/YY"/><FLD label="CVV *" value={cv} onChange={v=>setCv(v.replace(/\D/g,"").slice(0,4))} ph="123"/></div>
        <div style={{display:"flex",gap:5,fontSize:12,color:"#94a3b8",marginBottom:2,alignItems:"center"}}><Lock size={11}/>SSL encrypted</div></div>
      )}
      {err&&<div style={{background:"#fef2f2",color:"#991b1b",padding:"9px 12px",borderRadius:8,fontSize:13,fontWeight:600,marginTop:10}}>{err}</div>}
      <button onClick={pay} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:12,fontSize:14,marginTop:6}}>
        {method==="mpesa"?<><Phone size={14}/>Pay KSh 2,999 via M-Pesa</>:<><CreditCard size={14}/>Pay KSh 2,999 via Card</>}
      </button>
      <p style={{textAlign:"center",marginTop:10,fontSize:12,color:"#94a3b8"}}>Cancel anytime. No hidden charges.</p>
    </Modal>
  );
}

function Pricing({onSelect}){
  const [sel,setSel]=useState(null);
  return(
    <div style={{minHeight:"100vh",background:"#f8fafc",display:"flex",flexDirection:"column",alignItems:"center",padding:"44px 24px"}}>
      <div style={{display:"flex",alignItems:"center",gap:11,marginBottom:8}}>
        <div style={{background:"linear-gradient(135deg,#7c3aed,#2563eb)",width:42,height:42,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center"}}><ShoppingBag size={20} color="#fff"/></div>
        <span style={{fontSize:24,fontWeight:900,color:"#1e293b"}}>SwiftPOS</span>
      </div>
      <p style={{color:"#64748b",marginBottom:36,fontSize:14}}>Choose your plan to get started</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,width:"100%",maxWidth:660}}>
        {Object.values(PLANS).map(p=>{
          const ip=p.id==="premium",active=sel===p.id;
          return(
            <div key={p.id} onClick={()=>setSel(p.id)} style={{background:"#fff",borderRadius:18,padding:24,border:`2.5px solid ${active?(ip?"#7c3aed":"#475569"):"#e2e8f0"}`,cursor:"pointer",position:"relative"}}>
              {ip&&<div style={{position:"absolute",top:-11,left:"50%",transform:"translateX(-50%)",background:"linear-gradient(90deg,#7c3aed,#2563eb)",color:"#fff",padding:"3px 16px",borderRadius:99,fontSize:12,fontWeight:700,whiteSpace:"nowrap"}}>Most Popular</div>}
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
                <div style={{background:ip?"#ede9fe":"#f1f5f9",padding:9,borderRadius:9}}>{ip?<Crown size={18} color="#7c3aed"/>:<ShoppingBag size={18} color="#64748b"/>}</div>
                <div><div style={{fontWeight:800,fontSize:17}}>{p.name}</div><div style={{fontSize:13,color:ip?"#7c3aed":"#64748b",fontWeight:700}}>{p.price}</div></div>
              </div>
              {p.features.slice(0,6).map((f,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:7,fontSize:13,color:"#374151",marginBottom:6}}><Check size={12} color={ip?"#7c3aed":"#64748b"}/>{f}</div>)}
              {p.features.length>6&&<div style={{fontSize:12,color:"#7c3aed",fontWeight:600,marginTop:4}}>+{p.features.length-6} more features…</div>}
            </div>
          );
        })}
      </div>
      <button disabled={!sel} onClick={()=>onSelect(sel)} style={{...S.btn(sel?"linear-gradient(135deg,#7c3aed,#2563eb)":"#e2e8f0",sel?"#fff":"#94a3b8"),marginTop:22,padding:"12px 44px",fontSize:15,opacity:sel?1:.6,borderRadius:10}}>
        {sel==="premium"?"Continue to Payment":"Continue"} <ChevronRight size={16}/>
      </button>
    </div>
  );
}

function Login({onLogin,plan}){
  const [u,setU]=useState(""),[ p,setP]=useState(""),[ err,setErr]=useState(""),[ busy,setBusy]=useState(false);
  const DEMO={admin:{id:1,name:"Admin User",username:"admin",role:"admin"},manager:{id:2,name:"Jane Manager",username:"manager",role:"manager"},cashier:{id:3,name:"John Cashier",username:"cashier",role:"cashier"}};
  const go=()=>{
    if(!u.trim()||!p.trim()){setErr("Enter username and password");return;}
    setBusy(true);setErr("");
    const d=DEMO[u.toLowerCase()];
    if(d&&(p==="demo"||p===u.toLowerCase()+"123")){setTimeout(()=>onLogin(d),600);}
    else{setErr("Invalid credentials. Try: admin/demo · manager/demo · cashier/demo");setBusy(false);}
  };
  const pl=PLANS[plan];
  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#1e1b4b,#312e81,#4c1d95)",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{background:"#fff",borderRadius:20,padding:36,width:"100%",maxWidth:390,boxShadow:"0 24px 60px rgba(0,0,0,.3)"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{background:"linear-gradient(135deg,#7c3aed,#2563eb)",width:52,height:52,borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 11px"}}><ShoppingBag size={24} color="#fff"/></div>
          <h2 style={{margin:"0 0 4px",fontWeight:900,fontSize:21}}>SwiftPOS</h2>
          {pl&&<span style={{background:pl.color+"1a",color:pl.color,padding:"3px 11px",borderRadius:99,fontSize:12,fontWeight:700}}>{pl.name} Plan</span>}
        </div>
        <FLD label="Username" value={u} onChange={setU} ph="admin / manager / cashier"/>
        <div style={{marginBottom:18}}>
          <label style={{fontSize:12,fontWeight:600,color:"#374151",display:"block",marginBottom:4}}>Password</label>
          <input type="password" value={p} onChange={e=>setP(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()} style={S.inp} placeholder="demo"/>
        </div>
        {err&&<div style={{background:"#fef2f2",color:"#991b1b",padding:"9px 12px",borderRadius:8,fontSize:13,marginBottom:14,fontWeight:600}}>{err}</div>}
        <button onClick={go} disabled={busy} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:13,fontSize:14}}>
          {busy?<><Spin size={14}/>Signing in…</>:"Sign In"}
        </button>
        <div style={{marginTop:16,background:"#f8fafc",borderRadius:9,padding:11,fontSize:12,color:"#64748b"}}><strong>Demo:</strong> admin/demo · manager/demo · cashier/demo</div>
      </div>
    </div>
  );
}

function Dashboard({orders,products,expenses,plan,onUpgrade}){
  const ip=plan==="premium";
  const tod=orders.filter(o=>o.date===today());
  const todR=tod.reduce((s,o)=>s+o.total,0);
  const totR=orders.filter(o=>!o.returned).reduce((s,o)=>s+o.total,0);
  const totE=expenses.reduce((s,e)=>s+e.amount,0);
  const low=products.filter(p=>p.stock<=5);
  const last7=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const ds=d.toISOString().split("T")[0];
    return{day:d.toLocaleDateString("en",{weekday:"short"}),revenue:orders.filter(o=>o.date===ds&&!o.returned).reduce((s,o)=>s+o.total,0)};});
  const catD=CATS.slice(1).map(cat=>({name:cat,value:products.filter(p=>p.category===cat).reduce((s,p)=>s+p.price*p.stock,0)})).filter(x=>x.value>0);
  return(
    <div style={{padding:20}}>
      <h2 style={{margin:"0 0 18px",fontWeight:800,fontSize:21}}>Dashboard</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:13,marginBottom:18}}>
        <SCrd label="Today's Revenue" val={ksh(todR)} Icon={TrendingUp} color="#7c3aed" sub={`${tod.length} orders`}/>
        <SCrd label="Total Revenue" val={ksh(totR)} Icon={DollarSign} color="#2563eb" sub="All time"/>
        <SCrd label="Total Expenses" val={ksh(totE)} Icon={ArrowDownCircle} color="#db2777" locked={!ip}/>
        <SCrd label="Net Profit" val={ksh(totR-totE)} Icon={BarChart2} color="#059669" locked={!ip}/>
        <SCrd label="Products" val={products.length} Icon={Package} color="#d97706" sub={`${low.length} low stock`}/>
        <SCrd label="Orders" val={orders.length} Icon={ShoppingCart} color="#0891b2"/>
      </div>
      {!ip&&<div style={{background:"linear-gradient(135deg,#7c3aed,#2563eb)",borderRadius:14,padding:"16px 20px",marginBottom:18,display:"flex",alignItems:"center",gap:14}}>
        <Crown size={24} color="#fff" style={{flexShrink:0}}/>
        <div style={{flex:1}}><div style={{fontWeight:800,fontSize:14,color:"#fff"}}>Upgrade to Premium</div><div style={{fontSize:13,color:"rgba(255,255,255,.8)"}}>Unlock analytics, CRM, suppliers, branches, vouchers, shifts & more.</div></div>
        <button onClick={onUpgrade} style={{...S.btn("#fff","#7c3aed"),padding:"9px 18px",fontSize:13}}>Upgrade — KSh 2,999/mo</button>
      </div>}
      <div style={{display:"grid",gridTemplateColumns:ip?"2fr 1fr":"1fr",gap:16,marginBottom:16}}>
        <div style={S.card}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>Revenue — Last 7 Days</h3>
          {ip?(
            <ResponsiveContainer width="100%" height={190}>
              <AreaChart data={last7}>
                <defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#7c3aed" stopOpacity={.2}/><stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="day" tick={{fontSize:11}}/><YAxis tick={{fontSize:10}}/><Tooltip formatter={v=>ksh(v)}/>
                <Area type="monotone" dataKey="revenue" stroke="#7c3aed" fill="url(#gr)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          ):<div style={{height:190,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10}}>
            <Lock size={24} color="#e2e8f0"/><p style={{color:"#94a3b8",fontSize:13,margin:0}}>Upgrade to view analytics</p></div>}
        </div>
        {ip&&catD.length>0&&<div style={S.card}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>Stock by Category</h3>
          <ResponsiveContainer width="100%" height={190}>
            <PieChart><Pie data={catD} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value">{catD.map((_,i)=><Cell key={i} fill={PC[i%PC.length]}/>)}</Pie><Tooltip formatter={v=>ksh(v)}/></PieChart>
          </ResponsiveContainer>
        </div>}
      </div>
      {low.length>0&&<div style={{...S.card,borderLeft:"4px solid #d97706"}}>
        <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:9,color:"#d97706",fontWeight:700,fontSize:14}}><AlertTriangle size={16}/>Low Stock Alert ({low.length} items)</div>
        <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>{low.map(p=><span key={p.id} style={{background:"#fffbeb",color:"#92400e",padding:"4px 11px",borderRadius:7,fontSize:12}}>{p.name} — {p.stock} left</span>)}</div>
      </div>}
    </div>
  );
}

function POS({products,setProducts,customers,setCustomers,orders,setOrders,vouchers,setVouchers,shift,setShift,user,settings,plan,toast}){
  const [cart,setCart]=useState([]);
  const [search,setSearch]=useState(""),[ cat,setCat]=useState("All"),[ payM,setPayM]=useState("Cash");
  const [manD,setManD]=useState(""),[ vcode,setVcode]=useState(""),[ appV,setAppV]=useState(null),[ cust,setCust]=useState(null);
  const [receipt,setReceipt]=useState(null),[ busy,setBusy]=useState(false),[ showSh,setShowSh]=useState(false),[ sfloat,setSfloat]=useState("");
  const ip=plan==="premium";
  const activePayM=(!ip&&payM==="Card")?"Cash":payM;
  const filt=products.filter(p=>{
    const mc=cat==="All"||p.category===cat;
    const ms=p.name.toLowerCase().includes(search.toLowerCase())||p.sku.toLowerCase().includes(search.toLowerCase());
    return mc&&ms&&p.stock>0;
  });
  const addCart=p=>setCart(cc=>{const e=cc.find(i=>i.id===p.id);if(e)return cc.map(i=>i.id===p.id?{...i,qty:Math.min(i.qty+1,p.stock)}:i);return[...cc,{...p,qty:1}];});
  const updQ=(id,q)=>{if(q<1){setCart(cc=>cc.filter(i=>i.id!==id));return;}const pr=products.find(p=>p.id===id);if(pr&&q>pr.stock){toast("Not enough stock","warn");return;}setCart(cc=>cc.map(i=>i.id===id?{...i,qty:q}:i));};
  const applyV=()=>{
    const code=vcode.trim().toUpperCase();if(!code){toast("Enter a voucher code","warn");return;}
    const v=vouchers.find(v=>v.code===code&&v.active);
    if(!v){toast("Voucher not found or inactive","err");return;}
    if(v.uses>=v.maxUses){toast("Voucher usage limit reached","err");return;}
    if(v.expiry&&v.expiry<today()){toast("This voucher has expired","err");return;}
    if(sub<v.minOrder){toast(`Minimum order ${ksh(v.minOrder)} required`,"warn");return;}
    setAppV(v);toast(`Voucher "${v.code}" applied!`,"ok");
  };
  const sub=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const tax=settings.taxOn?Math.round(sub*settings.taxRate/100):0;
  const vdis=appV?(appV.type==="percent"?Math.round(sub*appV.value/100):appV.value):0;
  const mdis=Number(manD)||0;
  const total=Math.max(0,sub+tax-vdis-mdis);
  const checkout=()=>{
    if(!cart.length){toast("Cart is empty","warn");return;}
    setBusy(true);
    setTimeout(()=>{
      const oid="ORD-"+String(orders.length+1).padStart(4,"0");
      const ord={id:oid,cashier:user.name,customer:cust?cust.name:"Walk-in",cid:cust?.id||null,total,method:activePayM,date:today(),returned:false,discount:vdis+mdis,tax,
        items:cart.map(i=>({pid:i.id,name:i.name,qty:i.qty,price:i.price}))};
      setOrders(os=>[ord,...os]);
      setProducts(ps=>ps.map(p=>{const ci=cart.find(i=>i.id===p.id);return ci?{...p,stock:p.stock-ci.qty}:p;}));
      if(cust)setCustomers(cs=>cs.map(cc=>cc.id===cust.id?{...cc,total_spent:cc.total_spent+total,visits:cc.visits+1,loyalty_points:cc.loyalty_points+Math.floor(total/100)}:cc));
      if(appV)setVouchers(vs=>vs.map(v=>v.id===appV.id?{...v,uses:v.uses+1}:v));
      if(ip&&shift.open)setShift(s=>({...s,sales:s.sales+total,txns:s.txns+1}));
      setReceipt(ord);setCart([]);setManD("");setVcode("");setAppV(null);setCust(null);setBusy(false);
    },800);
  };
  const openShift=()=>{setShift({open:true,cashier:user.name,at:new Date().toISOString(),float:Number(sfloat)||0,sales:0,txns:0});setShowSh(false);toast("Shift opened","ok");};
  const closeShift=()=>{toast(`Shift closed · Sales: ${ksh(shift.sales)} · ${shift.txns} txns`,"inf");setShift({...EMPTY_SHIFT});};
  if(receipt)return(
    <div style={{padding:20,maxWidth:400,margin:"0 auto"}}>
      <div style={{...S.card,textAlign:"center"}}>
        <CheckCircle size={42} color="#16a34a" style={{marginBottom:11}}/>
        <h3 style={{margin:"0 0 4px",fontWeight:800,fontSize:17}}>Payment Successful!</h3>
        <p style={{color:"#64748b",fontSize:13,margin:"0 0 18px"}}>{receipt.id} · {receipt.method}</p>
        <div style={{background:"#f8fafc",borderRadius:11,padding:14,marginBottom:18,textAlign:"left"}}>
          <div style={{fontWeight:800,fontSize:14,marginBottom:2}}>{settings.bname}</div>
          <div style={{fontSize:12,color:"#94a3b8",marginBottom:9}}>{settings.address}</div>
          <div style={{fontSize:12,color:"#64748b",marginBottom:9}}>Cashier: {receipt.cashier} | {receipt.customer}</div>
          {receipt.items.map((it,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:5}}><span>{it.name} ×{it.qty}</span><span>{ksh(it.price*it.qty)}</span></div>)}
          <div style={{borderTop:"1px dashed #e2e8f0",marginTop:9,paddingTop:9}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:2}}><span>Subtotal</span><span>{ksh(receipt.items.reduce((s,i)=>s+i.price*i.qty,0))}</span></div>
            {receipt.tax>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:2}}><span>Tax ({settings.taxRate}%)</span><span>{ksh(receipt.tax)}</span></div>}
            {receipt.discount>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"#059669",marginBottom:2}}><span>Discount</span><span>-{ksh(receipt.discount)}</span></div>}
            <div style={{display:"flex",justifyContent:"space-between",fontWeight:800,fontSize:16,marginTop:6}}><span>TOTAL</span><span>{ksh(receipt.total)}</span></div>
          </div>
          <div style={{textAlign:"center",marginTop:11,fontSize:12,color:"#94a3b8"}}>{settings.footer}</div>
        </div>
        <button onClick={()=>setReceipt(null)} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:12,fontSize:14}}>New Sale</button>
      </div>
    </div>
  );
  return(
    <div style={{display:"grid",gridTemplateColumns:"1fr 330px",height:"100vh"}}>
      <div style={{padding:14,overflowY:"auto",background:"#f8fafc"}}>
        {ip&&<div style={{...S.card,marginBottom:10,padding:"8px 13px",display:"flex",alignItems:"center",gap:9}}>
          <Timer size={13} color={shift.open?"#059669":"#94a3b8"}/>
          {shift.open?<><span style={{flex:1,fontSize:12,fontWeight:600,color:"#059669"}}>Shift open · {ksh(shift.sales)} · {shift.txns} txns</span><button onClick={closeShift} style={{...S.btn("#fef2f2","#dc2626"),padding:"4px 9px",fontSize:11}}>Close Shift</button></>
          :<><span style={{flex:1,fontSize:12,color:"#94a3b8"}}>No open shift</span><button onClick={()=>setShowSh(true)} style={{...S.btn("#7c3aed"),padding:"4px 9px",fontSize:11}}>Open Shift</button></>}
        </div>}
        <div style={{position:"relative",marginBottom:9}}>
          <Search size={13} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"#94a3b8"}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} style={{...S.inp,paddingLeft:32}} placeholder="Search products or SKU…"/>
        </div>
        <div style={{display:"flex",gap:5,marginBottom:11,flexWrap:"wrap"}}>
          {CATS.map(ct=><button key={ct} onClick={()=>setCat(ct)} style={{padding:"4px 11px",borderRadius:7,border:"none",cursor:"pointer",fontWeight:600,fontSize:12,background:cat===ct?"#7c3aed":"#fff",color:cat===ct?"#fff":"#64748b"}}>{ct}</button>)}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(128px,1fr))",gap:9}}>
          {filt.map(p=>(
            <div key={p.id} onClick={()=>addCart(p)} style={{background:"#fff",borderRadius:11,padding:11,cursor:"pointer",border:"1.5px solid #e2e8f0",transition:"border-color .12s"}}
              onMouseEnter={e=>e.currentTarget.style.borderColor="#7c3aed"} onMouseLeave={e=>e.currentTarget.style.borderColor="#e2e8f0"}>
              <div style={{background:"#f1f5f9",borderRadius:7,height:52,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:7}}><Package size={20} color="#94a3b8"/></div>
              <div style={{fontSize:12,fontWeight:600,color:"#1e293b",marginBottom:2,lineHeight:1.3}}>{p.name}</div>
              <div style={{fontSize:13,fontWeight:800,color:"#7c3aed"}}>{ksh(p.price)}</div>
              <div style={{fontSize:11,color:p.stock<=5?"#d97706":"#94a3b8"}}>Stock: {p.stock}</div>
            </div>
          ))}
          {!filt.length&&<Empty Icon={Package} msg="No products found"/>}
        </div>
      </div>
      <div style={{background:"#fff",borderLeft:"1px solid #f1f5f9",display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{padding:"11px 14px",borderBottom:"1px solid #f1f5f9",fontWeight:800,fontSize:14,display:"flex",alignItems:"center",gap:7}}>
          <ShoppingCart size={15} color="#7c3aed"/>Cart
          {cart.length>0&&<span style={{background:"#7c3aed",color:"#fff",borderRadius:99,fontSize:11,padding:"1px 7px"}}>{cart.length}</span>}
          {cart.length>0&&<button onClick={()=>setCart([])} style={{marginLeft:"auto",...S.btn("#fef2f2","#dc2626"),padding:"3px 8px",fontSize:11}}>Clear</button>}
        </div>
        {ip&&<div style={{padding:"7px 13px",borderBottom:"1px solid #f1f5f9"}}>
          <select value={cust?.id||""} onChange={e=>setCust(customers.find(cc=>cc.id===Number(e.target.value))||null)} style={{...S.inp,fontSize:12}}>
            <option value="">Walk-in Customer</option>
            {customers.map(cc=><option key={cc.id} value={cc.id}>{cc.name} ({cc.loyalty_points} pts)</option>)}
          </select>
        </div>}
        <div style={{flex:1,overflowY:"auto",padding:"3px 0"}}>
          {!cart.length?<Empty Icon={ShoppingCart} msg="Cart is empty"/>:cart.map(it=>(
            <div key={it.id} style={{padding:"7px 13px",borderBottom:"1px solid #f8fafc",display:"flex",alignItems:"center",gap:7}}>
              <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{it.name}</div><div style={{fontSize:12,color:"#7c3aed",fontWeight:700}}>{ksh(it.price*it.qty)}</div></div>
              <div style={{display:"flex",alignItems:"center",gap:4}}>
                <button onClick={()=>updQ(it.id,it.qty-1)} style={{...S.btn("#f1f5f9","#374151"),padding:"3px 6px"}}><Minus size={11}/></button>
                <span style={{fontSize:13,fontWeight:700,minWidth:18,textAlign:"center"}}>{it.qty}</span>
                <button onClick={()=>updQ(it.id,it.qty+1)} style={{...S.btn("#7c3aed"),padding:"3px 6px"}}><Plus size={11}/></button>
              </div>
              <button onClick={()=>setCart(cc=>cc.filter(i=>i.id!==it.id))} style={{background:"none",border:"none",cursor:"pointer",color:"#fca5a5",padding:2}}><Trash2 size={12}/></button>
            </div>
          ))}
        </div>
        <div style={{padding:12,borderTop:"1px solid #f1f5f9"}}>
          {ip&&<>
            <div style={{marginBottom:8}}>
              <label style={{fontSize:11,fontWeight:600,color:"#64748b",display:"block",marginBottom:3}}>Manual Discount (KSh)</label>
              <input type="number" value={manD} onChange={e=>setManD(e.target.value)} style={{...S.inp,fontSize:12}} placeholder="0" min="0"/>
            </div>
            <div style={{marginBottom:9}}>
              <label style={{fontSize:11,fontWeight:600,color:"#64748b",display:"block",marginBottom:3}}>Voucher Code</label>
              {appV?(
                <div style={{display:"flex",alignItems:"center",gap:7,background:"#f0fdf4",padding:"7px 11px",borderRadius:8}}>
                  <Check size={12} color="#16a34a"/><span style={{flex:1,fontSize:12,fontWeight:600,color:"#166534"}}>{appV.code} (-{ksh(vdis)})</span>
                  <button onClick={()=>{setAppV(null);setVcode("");}} style={{background:"none",border:"none",cursor:"pointer",color:"#94a3b8"}}><X size={12}/></button>
                </div>
              ):(
                <div style={{display:"flex",gap:5}}>
                  <input value={vcode} onChange={e=>setVcode(e.target.value.toUpperCase())} style={{...S.inp,fontSize:12}} placeholder="e.g. WELCOME10"/>
                  <button onClick={applyV} style={{...S.btn("#7c3aed"),padding:"7px 10px",fontSize:12}}>Apply</button>
                </div>
              )}
            </div>
          </>}
          <div style={{display:"grid",gridTemplateColumns:`repeat(${ip?3:2},1fr)`,gap:5,marginBottom:9}}>
            {["Cash","M-Pesa",...(ip?["Card"]:[])].map(m=>(
              <button key={m} onClick={()=>setPayM(m)} style={{padding:"7px",borderRadius:7,border:`2px solid ${activePayM===m?"#7c3aed":"#e2e8f0"}`,cursor:"pointer",fontWeight:600,fontSize:12,background:activePayM===m?"#ede9fe":"#fff",color:activePayM===m?"#7c3aed":"#64748b"}}>{m}</button>
            ))}
          </div>
          <div style={{background:"#f8fafc",borderRadius:9,padding:9,marginBottom:9}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:2}}><span>Subtotal</span><span>{ksh(sub)}</span></div>
            {settings.taxOn&&<div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:2}}><span>Tax ({settings.taxRate}%)</span><span>{ksh(tax)}</span></div>}
            {(vdis+mdis)>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"#059669",marginBottom:2}}><span>Discount</span><span>-{ksh(vdis+mdis)}</span></div>}
            <div style={{display:"flex",justifyContent:"space-between",fontWeight:800,fontSize:15,borderTop:"1px solid #e2e8f0",paddingTop:6,marginTop:3}}><span>TOTAL</span><span>{ksh(total)}</span></div>
          </div>
          <button onClick={checkout} disabled={!cart.length||busy} style={{...S.btn(cart.length?"linear-gradient(135deg,#7c3aed,#2563eb)":"#e2e8f0",cart.length?"#fff":"#94a3b8"),width:"100%",justifyContent:"center",padding:11,fontSize:13}}>
            {busy?<><Spin size={13}/>Processing…</>:`Charge ${ksh(total)}`}
          </button>
        </div>
      </div>
      {showSh&&<Modal w={340} onClose={()=>setShowSh(false)}>
        <MH title="Open Shift" onClose={()=>setShowSh(false)}/>
        <FLD label="Opening Float (KSh)" value={sfloat} onChange={setSfloat} type="number" ph="0"/>
        <button onClick={openShift} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:11}}>Open Shift</button>
      </Modal>}
    </div>
  );
}

function Products({products,setProducts,plan,onUpgrade,toast}){
  const [search,setSearch]=useState(""),[ cat,setCat]=useState("All"),[ showM,setShowM]=useState(false),[ editing,setEditing]=useState(null);
  const [adjP,setAdjP]=useState(null),[ adjQ,setAdjQ]=useState("");
  const [form,setForm]=useState({name:"",sku:"",category:"Food",price:"",stock:"",supplier:""});
  const ip=plan==="premium";
  const filt=products.filter(p=>(cat==="All"||p.category===cat)&&(p.name.toLowerCase().includes(search.toLowerCase())||p.sku.toLowerCase().includes(search.toLowerCase())));
  const openAdd=()=>{setEditing(null);setForm({name:"",sku:"",category:"Food",price:"",stock:"",supplier:""});setShowM(true);};
  const openEdit=p=>{setEditing(p);setForm({name:p.name,sku:p.sku,category:p.category,price:String(p.price),stock:String(p.stock),supplier:p.supplier});setShowM(true);};
  const save=()=>{
    if(!form.name.trim()||!form.price){toast("Name and price are required","warn");return;}
    if(editing){setProducts(ps=>ps.map(p=>p.id===editing.id?{...p,...form,price:Number(form.price),stock:Number(form.stock)}:p));toast("Product updated","ok");}
    else{if(!ip&&products.length>=50){toast("50-product limit reached on Basic plan","warn");onUpgrade();return;}
      setProducts(ps=>[...ps,{...form,id:Date.now(),price:Number(form.price),stock:Number(form.stock)}]);toast("Product added","ok");}
    setShowM(false);
  };
  const applyAdj=()=>{
    const q=parseInt(adjQ);if(isNaN(q)||q===0){toast("Enter a non-zero number","warn");return;}
    const ns=adjP.stock+q;if(ns<0){toast(`Cannot go below 0. Max reduction: -${adjP.stock}`,"warn");return;}
    setProducts(ps=>ps.map(p=>p.id===adjP.id?{...p,stock:ns}:p));
    toast(`Stock ${q>0?"+":""}${q}. New stock: ${ns}`,"ok");setAdjP(null);setAdjQ("");
  };
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{margin:0,fontWeight:800,fontSize:21}}>Products</h2>
        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>exportCSV(products.map(p=>({Name:p.name,SKU:p.sku,Category:p.category,Price:p.price,Stock:p.stock,Supplier:p.supplier})),"products")} style={S.btn("#f1f5f9","#374151")}><FileText size={13}/>Export CSV</button>
          <button onClick={openAdd} style={S.btn("linear-gradient(135deg,#7c3aed,#2563eb)")}><Plus size={13}/>Add Product</button>
        </div>
      </div>
      <div style={{display:"flex",gap:7,marginBottom:11,flexWrap:"wrap"}}>
        <div style={{position:"relative",flex:1,minWidth:170}}>
          <Search size={13} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"#94a3b8"}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} style={{...S.inp,paddingLeft:32}} placeholder="Search by name or SKU…"/>
        </div>
        {CATS.map(ct=><button key={ct} onClick={()=>setCat(ct)} style={{padding:"6px 13px",borderRadius:7,border:"none",cursor:"pointer",fontWeight:600,fontSize:12,background:cat===ct?"#7c3aed":"#fff",color:cat===ct?"#fff":"#64748b"}}>{ct}</button>)}
      </div>
      <div style={S.card}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:"2px solid #f1f5f9"}}>{["Product","SKU","Category","Price","Stock","Status","Actions"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>{filt.map(p=>(
            <tr key={p.id} style={{borderBottom:"1px solid #f8fafc"}}>
              <td style={{...S.td,fontWeight:600}}>{p.name}</td>
              <td style={{...S.td,color:"#64748b",fontSize:12}}>{p.sku}</td>
              <td style={S.td}><span style={{background:"#f1f5f9",padding:"2px 9px",borderRadius:7,fontSize:12}}>{p.category}</span></td>
              <td style={{...S.td,fontWeight:700,color:"#7c3aed"}}>{ksh(p.price)}</td>
              <td style={{...S.td,fontWeight:600}}>{p.stock}</td>
              <td style={S.td}>{sBadge(p.stock)}</td>
              <td style={S.td}>
                <div style={{display:"flex",gap:5}}>
                  <button onClick={()=>openEdit(p)} style={{...S.btn("#ede9fe","#7c3aed"),padding:"4px 8px"}}><Edit2 size={12}/></button>
                  {ip&&<button onClick={()=>{setAdjP(p);setAdjQ("");}} style={{...S.btn("#f0fdf4","#059669"),padding:"4px 8px"}} title="Adjust Stock"><RefreshCw size={12}/></button>}
                  <button onClick={()=>{setProducts(ps=>ps.filter(x=>x.id!==p.id));toast("Product deleted","ok");}} style={{...S.btn("#fef2f2","#dc2626"),padding:"4px 8px"}}><Trash2 size={12}/></button>
                </div>
              </td>
            </tr>
          ))}</tbody>
        </table>
        {!filt.length&&<Empty Icon={Package} msg="No products found"/>}
      </div>
      {showM&&<Modal onClose={()=>setShowM(false)}>
        <MH title={editing?"Edit Product":"Add Product"} onClose={()=>setShowM(false)}/>
        <FLD label="Name *" value={form.name} onChange={v=>setForm(f=>({...f,name:v}))}/>
        <FLD label="SKU" value={form.sku} onChange={v=>setForm(f=>({...f,sku:v}))}/>
        <FLD label="Category" value={form.category} onChange={v=>setForm(f=>({...f,category:v}))} opts={CATS.slice(1)}/>
        <FLD label="Price (KSh) *" value={form.price} onChange={v=>setForm(f=>({...f,price:v}))} type="number"/>
        <FLD label="Stock Quantity" value={form.stock} onChange={v=>setForm(f=>({...f,stock:v}))} type="number"/>
        <FLD label="Supplier" value={form.supplier} onChange={v=>setForm(f=>({...f,supplier:v}))}/>
        <div style={{display:"flex",gap:9,marginTop:6}}>
          <button onClick={()=>setShowM(false)} style={{...S.btn("#f1f5f9","#374151"),flex:1,justifyContent:"center"}}>Cancel</button>
          <button onClick={save} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),flex:1,justifyContent:"center"}}>Save</button>
        </div>
      </Modal>}
      {adjP&&<Modal onClose={()=>setAdjP(null)} w={340}>
        <MH title={`Adjust Stock: ${adjP.name}`} onClose={()=>setAdjP(null)}/>
        <div style={{background:"#f8fafc",borderRadius:9,padding:11,marginBottom:13,fontSize:13}}>Current stock: <strong>{adjP.stock}</strong> units</div>
        <FLD label="Adjustment (+ to add, - to deduct)" value={adjQ} onChange={setAdjQ} type="number" ph="e.g. 10 or -5"/>
        {adjQ&&!isNaN(parseInt(adjQ))&&<div style={{background:(adjP.stock+parseInt(adjQ))<0?"#fef2f2":"#f0fdf4",borderRadius:8,padding:"8px 11px",marginBottom:13,fontSize:12,color:(adjP.stock+parseInt(adjQ))<0?"#991b1b":"#166534",fontWeight:600}}>
          New stock: {Math.max(0,adjP.stock+parseInt(adjQ))} units
        </div>}
        <div style={{display:"flex",gap:9}}>
          <button onClick={()=>setAdjP(null)} style={{...S.btn("#f1f5f9","#374151"),flex:1,justifyContent:"center"}}>Cancel</button>
          <button onClick={applyAdj} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),flex:1,justifyContent:"center"}}>Apply</button>
        </div>
      </Modal>}
    </div>
  );
}

function Orders({orders,setOrders,setProducts,plan,toast}){
  const [search,setSearch]=useState(""),[ sel,setSel]=useState(null),[ filter,setFilter]=useState("all");
  const ip=plan==="premium";
  const filt=orders.filter(o=>{
    const ms=o.id.toLowerCase().includes(search.toLowerCase())||o.customer.toLowerCase().includes(search.toLowerCase())||o.cashier.toLowerCase().includes(search.toLowerCase());
    const mf=filter==="all"||(filter==="returned"&&o.returned)||(filter==="completed"&&!o.returned);
    return ms&&mf;
  });
  // Use pid for reliable stock restore
  const doReturn=o=>{
    if(o.returned){toast("Order already returned","warn");return;}
    setOrders(os=>os.map(x=>x.id===o.id?{...x,returned:true}:x));
    setProducts(ps=>ps.map(p=>{const it=o.items.find(i=>i.pid===p.id);return it?{...p,stock:p.stock+it.qty}:p;}));
    toast(`${o.id} returned & stock restored`,"ok");setSel(null);
  };
  const todayRev=orders.filter(o=>o.date===today()&&!o.returned).reduce((s,o)=>s+o.total,0);
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{margin:0,fontWeight:800,fontSize:21}}>Orders</h2>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:13,color:"#64748b"}}>Today: <strong style={{color:"#7c3aed"}}>{ksh(todayRev)}</strong></span>
          <button onClick={()=>exportCSV(orders.map(o=>({ID:o.id,Customer:o.customer,Cashier:o.cashier,Total:o.total,Method:o.method,Date:o.date,Returned:o.returned?"Yes":"No",Discount:o.discount,Tax:o.tax})),"orders")} style={S.btn("#f1f5f9","#374151")}><FileText size={13}/>Export CSV</button>
        </div>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:11,flexWrap:"wrap"}}>
        <div style={{position:"relative",flex:1,minWidth:200}}>
          <Search size={13} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"#94a3b8"}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} style={{...S.inp,paddingLeft:32}} placeholder="Search by order ID, customer, cashier…"/>
        </div>
        {[["all","All"],["completed","Completed"],["returned","Returned"]].map(([v,l])=>(
          <button key={v} onClick={()=>setFilter(v)} style={{padding:"7px 14px",borderRadius:7,border:"none",cursor:"pointer",fontWeight:600,fontSize:12,background:filter===v?"#7c3aed":"#fff",color:filter===v?"#fff":"#64748b"}}>{l}</button>
        ))}
      </div>
      <div style={S.card}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:"2px solid #f1f5f9"}}>{["Order ID","Customer","Cashier","Total","Method","Date","Status",""].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>{filt.map(o=>(
            <tr key={o.id} style={{borderBottom:"1px solid #f8fafc"}}>
              <td style={{...S.td,fontWeight:700,color:"#7c3aed"}}>{o.id}</td>
              <td style={S.td}>{o.customer}</td>
              <td style={{...S.td,fontSize:12,color:"#64748b"}}>{o.cashier}</td>
              <td style={{...S.td,fontWeight:700}}>{ksh(o.total)}</td>
              <td style={S.td}><span style={{background:"#f1f5f9",padding:"2px 9px",borderRadius:7,fontSize:12}}>{o.method}</span></td>
              <td style={{...S.td,fontSize:12}}>{o.date}</td>
              <td style={S.td}>{o.returned?<span style={{background:"#fef2f2",color:"#dc2626",padding:"2px 9px",borderRadius:99,fontSize:11}}>Returned</span>:<span style={{background:"#f0fdf4",color:"#16a34a",padding:"2px 9px",borderRadius:99,fontSize:11}}>Completed</span>}</td>
              <td style={S.td}><div style={{display:"flex",gap:5}}>
                <button onClick={()=>setSel(o)} style={{...S.btn("#ede9fe","#7c3aed"),padding:"4px 8px"}}><FileText size={12}/></button>
                {ip&&!o.returned&&<button onClick={()=>doReturn(o)} style={{...S.btn("#fef2f2","#dc2626"),padding:"4px 8px"}} title="Return"><ArrowLeftRight size={12}/></button>}
              </div></td>
            </tr>
          ))}</tbody>
        </table>
        {!filt.length&&<Empty Icon={ShoppingCart} msg="No orders found"/>}
      </div>
      {sel&&<Modal onClose={()=>setSel(null)}>
        <MH title={`Order ${sel.id}`} onClose={()=>setSel(null)}/>
        <div style={{background:"#f8fafc",borderRadius:9,padding:13,marginBottom:13}}>
          {[["Customer",sel.customer],["Cashier",sel.cashier],["Payment",sel.method],["Date",sel.date]].map(([l,v])=>(
            <div key={l} style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:6}}><span style={{color:"#64748b"}}>{l}</span><span style={{fontWeight:600}}>{v}</span></div>
          ))}
        </div>
        <div style={{marginBottom:13}}>
          {sel.items.map((it,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:13,padding:"7px 0",borderBottom:"1px solid #f1f5f9"}}><span>{it.name} ×{it.qty}</span><span style={{fontWeight:700}}>{ksh(it.price*it.qty)}</span></div>)}
        </div>
        <div style={{background:"#f8fafc",borderRadius:9,padding:11}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:3}}><span>Subtotal</span><span>{ksh(sel.items.reduce((s,i)=>s+i.price*i.qty,0))}</span></div>
          {sel.tax>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:3}}><span>Tax</span><span>{ksh(sel.tax)}</span></div>}
          {sel.discount>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:"#059669",marginBottom:3}}><span>Discount</span><span>-{ksh(sel.discount)}</span></div>}
          <div style={{display:"flex",justifyContent:"space-between",fontWeight:800,fontSize:15,borderTop:"1px solid #e2e8f0",paddingTop:7,marginTop:3}}><span>Total</span><span>{ksh(sel.total)}</span></div>
        </div>
        {ip&&!sel.returned&&<button onClick={()=>doReturn(sel)} style={{...S.btn("#fef2f2","#dc2626"),width:"100%",justifyContent:"center",marginTop:13}}><ArrowLeftRight size={13}/>Process Return & Restore Stock</button>}
        {sel.returned&&<div style={{marginTop:13,background:"#fef2f2",borderRadius:9,padding:"9px 12px",fontSize:13,color:"#991b1b",fontWeight:600,textAlign:"center"}}>This order has been returned</div>}
      </Modal>}
    </div>
  );
}

function Customers({customers,setCustomers,orders,plan,onUpgrade,toast}){
  const [search,setSearch]=useState(""),[ showM,setShowM]=useState(false),[ editing,setEditing]=useState(null),[ viewC,setViewC]=useState(null);
  const [form,setForm]=useState({name:"",phone:"",email:""});
  if(plan!=="premium")return <Wall feature="Customer CRM & Loyalty" onUpgrade={onUpgrade}/>;
  const filt=customers.filter(cc=>cc.name.toLowerCase().includes(search.toLowerCase())||cc.phone.includes(search));
  const openAdd=()=>{setEditing(null);setForm({name:"",phone:"",email:""});setShowM(true);};
  const openEdit=cc=>{setEditing(cc);setForm({name:cc.name,phone:cc.phone,email:cc.email});setShowM(true);};
  const save=()=>{
    if(!form.name.trim()){toast("Name is required","warn");return;}
    if(editing)setCustomers(cs=>cs.map(cc=>cc.id===editing.id?{...cc,...form}:cc));
    else setCustomers(cs=>[...cs,{...form,id:Date.now(),total_spent:0,visits:0,loyalty_points:0}]);
    toast(editing?"Customer updated":"Customer added","ok");setShowM(false);
  };
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{margin:0,fontWeight:800,fontSize:21}}>Customers</h2>
        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>exportCSV(customers.map(c=>({Name:c.name,Phone:c.phone,Email:c.email,Total_Spent:c.total_spent,Visits:c.visits,Loyalty_Points:c.loyalty_points})),"customers")} style={S.btn("#f1f5f9","#374151")}><FileText size={13}/>Export CSV</button>
          <button onClick={openAdd} style={S.btn("linear-gradient(135deg,#7c3aed,#2563eb)")}><UserPlus size={13}/>Add Customer</button>
        </div>
      </div>
      <div style={{position:"relative",marginBottom:11}}>
        <Search size={13} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"#94a3b8"}}/>
        <input value={search} onChange={e=>setSearch(e.target.value)} style={{...S.inp,paddingLeft:32}} placeholder="Search by name or phone…"/>
      </div>
      <div style={S.card}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:"2px solid #f1f5f9"}}>{["Name","Phone","Email","Total Spent","Visits","Loyalty","Actions"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>{filt.map(cc=>(
            <tr key={cc.id} style={{borderBottom:"1px solid #f8fafc"}}>
              <td style={{...S.td,fontWeight:600}}>{cc.name}</td>
              <td style={S.td}>{cc.phone}</td>
              <td style={{...S.td,fontSize:12,color:"#64748b"}}>{cc.email||"—"}</td>
              <td style={{...S.td,fontWeight:700,color:"#7c3aed"}}>{ksh(cc.total_spent)}</td>
              <td style={S.td}>{cc.visits}</td>
              <td style={S.td}><span style={{background:"#fef9c3",color:"#854d0e",padding:"2px 9px",borderRadius:99,fontSize:11,fontWeight:700}}>⭐ {cc.loyalty_points} pts</span></td>
              <td style={S.td}><div style={{display:"flex",gap:5}}>
                <button onClick={()=>setViewC(cc)} style={{...S.btn("#f1f5f9","#374151"),padding:"4px 8px"}}><FileText size={12}/></button>
                <button onClick={()=>openEdit(cc)} style={{...S.btn("#ede9fe","#7c3aed"),padding:"4px 8px"}}><Edit2 size={12}/></button>
                <button onClick={()=>{setCustomers(cs=>cs.filter(x=>x.id!==cc.id));toast("Deleted","ok");}} style={{...S.btn("#fef2f2","#dc2626"),padding:"4px 8px"}}><Trash2 size={12}/></button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
        {!filt.length&&<Empty Icon={Users} msg="No customers found"/>}
      </div>
      {showM&&<Modal onClose={()=>setShowM(false)}>
        <MH title={editing?"Edit Customer":"Add Customer"} onClose={()=>setShowM(false)}/>
        <FLD label="Name *" value={form.name} onChange={v=>setForm(f=>({...f,name:v}))}/>
        <FLD label="Phone" value={form.phone} onChange={v=>setForm(f=>({...f,phone:v}))} ph="e.g. 0712 345 678"/>
        <FLD label="Email" value={form.email} onChange={v=>setForm(f=>({...f,email:v}))} ph="name@email.com"/>
        <div style={{display:"flex",gap:9,marginTop:6}}>
          <button onClick={()=>setShowM(false)} style={{...S.btn("#f1f5f9","#374151"),flex:1,justifyContent:"center"}}>Cancel</button>
          <button onClick={save} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),flex:1,justifyContent:"center"}}>Save</button>
        </div>
      </Modal>}
      {viewC&&<Modal onClose={()=>setViewC(null)}>
        <MH title={`${viewC.name}'s Profile`} onClose={()=>setViewC(null)}/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
          {[["Total Spent",ksh(viewC.total_spent),"#7c3aed"],["Visits",viewC.visits,"#2563eb"],["Loyalty",`⭐ ${viewC.loyalty_points}pts`,"#d97706"]].map(([l,v,col])=>(
            <div key={l} style={{background:"#f8fafc",borderRadius:9,padding:"10px 12px",textAlign:"center"}}>
              <div style={{fontSize:11,color:"#64748b",marginBottom:4}}>{l}</div>
              <div style={{fontSize:15,fontWeight:800,color:col}}>{v}</div>
            </div>
          ))}
        </div>
        <h4 style={{margin:"0 0 10px",fontSize:14,fontWeight:700}}>Order History</h4>
        {orders.filter(o=>o.cid===viewC.id).length===0?<Empty Icon={ShoppingCart} msg="No orders yet"/>
        :orders.filter(o=>o.cid===viewC.id).map(o=>(
          <div key={o.id} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f1f5f9",fontSize:13}}>
            <div><span style={{fontWeight:700,color:"#7c3aed"}}>{o.id}</span><span style={{color:"#64748b"}}> · {o.date}</span></div>
            <div style={{fontWeight:700}}>{ksh(o.total)}</div>
          </div>
        ))}
      </Modal>}
    </div>
  );
}

function Expenses({expenses,setExpenses,plan,onUpgrade,user,toast}){
  const [showM,setShowM]=useState(false),[editing,setEditingExp]=useState(null);
  const [form,setForm]=useState({desc:"",amount:"",cat:"Operations",date:today()});
  if(plan!=="premium")return <Wall feature="Expense Tracking" onUpgrade={onUpgrade}/>;
  const openEditExp=e=>{setEditingExp(e);setForm({desc:e.desc,amount:String(e.amount),cat:e.cat,date:e.date});setShowM(true);};
  const save=()=>{
    if(!form.desc.trim()||!form.amount){toast("Description and amount required","warn");return;}
    if(Number(form.amount)<=0){toast("Amount must be greater than 0","warn");return;}
    if(editing){setExpenses(es=>es.map(e=>e.id===editing.id?{...e,...form,amount:Number(form.amount)}:e));toast("Expense updated","ok");}
    else{setExpenses(es=>[...es,{...form,id:Date.now(),amount:Number(form.amount),by:user.name}]);toast("Expense added","ok");}
    setShowM(false);setEditingExp(null);setForm({desc:"",amount:"",cat:"Operations",date:today()});
  };
  const total=expenses.reduce((s,e)=>s+e.amount,0);
  const byCat=EXP_CATS.map(ct=>({name:ct,value:expenses.filter(e=>e.cat===ct).reduce((s,e)=>s+e.amount,0)})).filter(x=>x.value>0);
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{margin:0,fontWeight:800,fontSize:21}}>Expenses</h2>
        <button onClick={()=>setShowM(true)} style={S.btn("linear-gradient(135deg,#7c3aed,#2563eb)")}><Plus size={13}/>Add Expense</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:18}}>
        <SCrd label="Total Expenses" val={ksh(total)} Icon={ArrowDownCircle} color="#db2777"/>
        {byCat.slice(0,3).map(ct=><SCrd key={ct.name} label={ct.name} val={ksh(ct.value)} Icon={Tag} color="#7c3aed"/>)}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16}}>
        <div style={S.card}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{borderBottom:"2px solid #f1f5f9"}}>{["Description","Category","Amount","Date","By",""].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>{expenses.map(e=>(
              <tr key={e.id} style={{borderBottom:"1px solid #f8fafc"}}>
                <td style={{...S.td,fontWeight:600}}>{e.desc}</td>
                <td style={S.td}><span style={{background:"#f1f5f9",padding:"2px 9px",borderRadius:7,fontSize:12}}>{e.cat}</span></td>
                <td style={{...S.td,fontWeight:700,color:"#db2777"}}>{ksh(e.amount)}</td>
                <td style={{...S.td,fontSize:12}}>{e.date}</td>
                <td style={{...S.td,fontSize:12,color:"#64748b"}}>{e.by}</td>
                <td style={S.td}><div style={{display:"flex",gap:5}}>
                  <button onClick={()=>openEditExp(e)} style={{...S.btn("#ede9fe","#7c3aed"),padding:"3px 7px"}}><Edit2 size={11}/></button>
                  <button onClick={()=>{setExpenses(es=>es.filter(x=>x.id!==e.id));toast("Deleted","ok");}} style={{...S.btn("#fef2f2","#dc2626"),padding:"3px 7px"}}><Trash2 size={11}/></button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
          {!expenses.length&&<Empty Icon={Tag} msg="No expenses recorded"/>}
        </div>
        <div style={S.card}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>By Category</h3>
          {byCat.length>0
            ?<ResponsiveContainer width="100%" height={190}><PieChart><Pie data={byCat} cx="50%" cy="50%" outerRadius={72} dataKey="value" label={({name,percent})=>`${name.substring(0,4)} ${Math.round(percent*100)}%`} labelLine={false}>{byCat.map((_,i)=><Cell key={i} fill={PC[i%PC.length]}/>)}</Pie><Tooltip formatter={v=>ksh(v)}/></PieChart></ResponsiveContainer>
            :<Empty Icon={Tag} msg="No data yet"/>}
        </div>
      </div>
      {showM&&<Modal onClose={()=>{setShowM(false);setEditingExp(null);setForm({desc:"",amount:"",cat:"Operations",date:today()});}}>
        <MH title={editing?"Edit Expense":"Add Expense"} onClose={()=>{setShowM(false);setEditingExp(null);setForm({desc:"",amount:"",cat:"Operations",date:today()});}}/>
        <FLD label="Description *" value={form.desc} onChange={v=>setForm(f=>({...f,desc:v}))}/>
        <FLD label="Amount (KSh) *" value={form.amount} onChange={v=>setForm(f=>({...f,amount:v}))} type="number"/>
        <FLD label="Category" value={form.cat} onChange={v=>setForm(f=>({...f,cat:v}))} opts={EXP_CATS}/>
        <FLD label="Date" value={form.date} onChange={v=>setForm(f=>({...f,date:v}))} type="date"/>
        <div style={{display:"flex",gap:9,marginTop:6}}>
          <button onClick={()=>setShowM(false)} style={{...S.btn("#f1f5f9","#374151"),flex:1,justifyContent:"center"}}>Cancel</button>
          <button onClick={save} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),flex:1,justifyContent:"center"}}>Save</button>
        </div>
      </Modal>}
    </div>
  );
}

function Suppliers({suppliers,setSuppliers,plan,onUpgrade,toast}){
  const [showM,setShowM]=useState(false),[ editing,setEditing]=useState(null);
  const [form,setForm]=useState({name:"",contact:"",email:"",cat:"Food",status:"active",balance:"0"});
  if(plan!=="premium")return <Wall feature="Supplier Management" onUpgrade={onUpgrade}/>;
  const openAdd=()=>{setEditing(null);setForm({name:"",contact:"",email:"",cat:"Food",status:"active",balance:"0"});setShowM(true);};
  const openEdit=s=>{setEditing(s);setForm({name:s.name,contact:s.contact,email:s.email,cat:s.cat,status:s.status,balance:String(s.balance)});setShowM(true);};
  const save=()=>{
    if(!form.name.trim()){toast("Supplier name required","warn");return;}
    if(editing)setSuppliers(ss=>ss.map(s=>s.id===editing.id?{...s,...form,balance:Number(form.balance)}:s));
    else setSuppliers(ss=>[...ss,{...form,id:Date.now(),balance:Number(form.balance)}]);
    toast(editing?"Supplier updated":"Supplier added","ok");setShowM(false);
  };
  const [supSearch,setSupSearch]=useState("");
  const totalOwed=suppliers.reduce((s,sup)=>s+sup.balance,0);
  const filtSup=suppliers.filter(s=>s.name.toLowerCase().includes(supSearch.toLowerCase())||s.contact.includes(supSearch));
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{margin:0,fontWeight:800,fontSize:21}}>Suppliers</h2>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          {totalOwed>0&&<span style={{fontSize:13,color:"#dc2626",fontWeight:600}}>Total Owed: {ksh(totalOwed)}</span>}
          <button onClick={openAdd} style={S.btn("linear-gradient(135deg,#7c3aed,#2563eb)")}><Plus size={13}/>Add Supplier</button>
        </div>
      </div>
      <div style={{position:"relative",marginBottom:11}}>
        <Search size={13} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"#94a3b8"}}/>
        <input value={supSearch} onChange={e=>setSupSearch(e.target.value)} style={{...S.inp,paddingLeft:32}} placeholder="Search suppliers…"/>
      </div>
      <div style={S.card}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:"2px solid #f1f5f9"}}>{["Supplier","Contact","Email","Category","Status","Balance","Actions"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>{filtSup.map(s=>(
            <tr key={s.id} style={{borderBottom:"1px solid #f8fafc"}}>
              <td style={{...S.td,fontWeight:600}}>{s.name}</td>
              <td style={S.td}>{s.contact}</td>
              <td style={{...S.td,fontSize:12,color:"#64748b"}}>{s.email||"—"}</td>
              <td style={S.td}><span style={{background:"#f1f5f9",padding:"2px 9px",borderRadius:7,fontSize:12}}>{s.cat}</span></td>
              <td style={S.td}><span style={{background:s.status==="active"?"#f0fdf4":"#fef2f2",color:s.status==="active"?"#16a34a":"#dc2626",padding:"2px 9px",borderRadius:99,fontSize:11}}>{s.status}</span></td>
              <td style={{...S.td,fontWeight:700,color:s.balance>0?"#dc2626":"#16a34a"}}>{ksh(s.balance)}</td>
              <td style={S.td}><div style={{display:"flex",gap:5}}>
                <button onClick={()=>openEdit(s)} style={{...S.btn("#ede9fe","#7c3aed"),padding:"4px 8px"}}><Edit2 size={12}/></button>
                <button onClick={()=>{setSuppliers(ss=>ss.filter(x=>x.id!==s.id));toast("Supplier removed","ok");}} style={{...S.btn("#fef2f2","#dc2626"),padding:"4px 8px"}}><Trash2 size={12}/></button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
        {!suppliers.length&&<Empty Icon={Truck} msg="No suppliers added"/>}
      </div>
      {showM&&<Modal onClose={()=>setShowM(false)}>
        <MH title={editing?"Edit Supplier":"Add Supplier"} onClose={()=>setShowM(false)}/>
        <FLD label="Name *" value={form.name} onChange={v=>setForm(f=>({...f,name:v}))}/>
        <FLD label="Contact" value={form.contact} onChange={v=>setForm(f=>({...f,contact:v}))} ph="e.g. 0711 111 111"/>
        <FLD label="Email" value={form.email} onChange={v=>setForm(f=>({...f,email:v}))} ph="supplier@email.com"/>
        <FLD label="Category" value={form.cat} onChange={v=>setForm(f=>({...f,cat:v}))} opts={CATS.slice(1)}/>
        <FLD label="Status" value={form.status} onChange={v=>setForm(f=>({...f,status:v}))} opts={["active","inactive"]}/>
        <FLD label="Outstanding Balance (KSh)" value={form.balance} onChange={v=>setForm(f=>({...f,balance:v}))} type="number"/>
        <div style={{display:"flex",gap:9,marginTop:6}}>
          <button onClick={()=>setShowM(false)} style={{...S.btn("#f1f5f9","#374151"),flex:1,justifyContent:"center"}}>Cancel</button>
          <button onClick={save} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),flex:1,justifyContent:"center"}}>Save</button>
        </div>
      </Modal>}
    </div>
  );
}

function Branches({branches,setBranches,plan,onUpgrade,toast}){
  const [showM,setShowM]=useState(false),[ editing,setEditing]=useState(null);
  const [form,setForm]=useState({name:"",location:"",phone:"",manager:"",status:"active"});
  if(plan!=="premium")return <Wall feature="Branch Management" onUpgrade={onUpgrade}/>;
  const openAdd=()=>{setEditing(null);setForm({name:"",location:"",phone:"",manager:"",status:"active"});setShowM(true);};
  const openEdit=b=>{setEditing(b);setForm({name:b.name,location:b.location,phone:b.phone,manager:b.manager,status:b.status});setShowM(true);};
  const save=()=>{
    if(!form.name.trim()){toast("Branch name required","warn");return;}
    if(editing)setBranches(bs=>bs.map(b=>b.id===editing.id?{...b,...form}:b));
    else setBranches(bs=>[...bs,{...form,id:Date.now(),main:false}]);
    toast(editing?"Branch updated":"Branch added","ok");setShowM(false);
  };
  const del=b=>{if(b.main){toast("Cannot delete the main branch","err");return;}setBranches(bs=>bs.filter(x=>x.id!==b.id));toast("Branch removed","ok");};
  const [brSearch,setBrSearch]=useState("");
  const filtBr=branches.filter(b=>b.name.toLowerCase().includes(brSearch.toLowerCase())||b.location.toLowerCase().includes(brSearch.toLowerCase()));
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{margin:0,fontWeight:800,fontSize:21}}>Branches</h2>
        <button onClick={openAdd} style={S.btn("linear-gradient(135deg,#7c3aed,#2563eb)")}><Plus size={13}/>Add Branch</button>
      </div>
      <div style={{position:"relative",marginBottom:14}}>
        <Search size={13} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"#94a3b8"}}/>
        <input value={brSearch} onChange={e=>setBrSearch(e.target.value)} style={{...S.inp,paddingLeft:32}} placeholder="Search branches…"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:14}}>
        {filtBr.map(b=>(
          <div key={b.id} style={{...S.card,border:b.main?"2px solid #7c3aed":"1.5px solid #e2e8f0",position:"relative"}}>
            {b.main&&<span style={{position:"absolute",top:11,right:11,background:"#ede9fe",color:"#7c3aed",padding:"2px 9px",borderRadius:99,fontSize:11,fontWeight:700}}>Main</span>}
            <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:9}}>
              <div style={{background:"#ede9fe",padding:8,borderRadius:8}}><GitBranch size={16} color="#7c3aed"/></div>
              <div><div style={{fontWeight:700,fontSize:14}}>{b.name}</div><div style={{fontSize:12,color:"#64748b"}}>{b.location}</div></div>
            </div>
            <div style={{fontSize:12,color:"#64748b",marginBottom:2}}>📞 {b.phone||"—"}</div>
            <div style={{fontSize:12,color:"#64748b",marginBottom:9}}>👤 {b.manager||"Unassigned"}</div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <span style={{background:b.status==="active"?"#f0fdf4":"#fef2f2",color:b.status==="active"?"#16a34a":"#dc2626",padding:"2px 9px",borderRadius:99,fontSize:11}}>{b.status}</span>
              <div style={{display:"flex",gap:5}}>
                <button onClick={()=>openEdit(b)} style={{...S.btn("#ede9fe","#7c3aed"),padding:"4px 8px"}}><Edit2 size={12}/></button>
                {!b.main&&<button onClick={()=>del(b)} style={{...S.btn("#fef2f2","#dc2626"),padding:"4px 8px"}}><Trash2 size={12}/></button>}
              </div>
            </div>
          </div>
        ))}
      </div>
      {showM&&<Modal onClose={()=>setShowM(false)}>
        <MH title={editing?"Edit Branch":"Add Branch"} onClose={()=>setShowM(false)}/>
        <FLD label="Branch Name *" value={form.name} onChange={v=>setForm(f=>({...f,name:v}))}/>
        <FLD label="Location" value={form.location} onChange={v=>setForm(f=>({...f,location:v}))} ph="e.g. Nairobi CBD"/>
        <FLD label="Phone" value={form.phone} onChange={v=>setForm(f=>({...f,phone:v}))} ph="+254 700 000000"/>
        <FLD label="Branch Manager" value={form.manager} onChange={v=>setForm(f=>({...f,manager:v}))} ph="Manager name"/>
        <FLD label="Status" value={form.status} onChange={v=>setForm(f=>({...f,status:v}))} opts={["active","inactive"]}/>
        <div style={{display:"flex",gap:9,marginTop:6}}>
          <button onClick={()=>setShowM(false)} style={{...S.btn("#f1f5f9","#374151"),flex:1,justifyContent:"center"}}>Cancel</button>
          <button onClick={save} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),flex:1,justifyContent:"center"}}>Save</button>
        </div>
      </Modal>}
    </div>
  );
}

function Vouchers({vouchers,setVouchers,plan,onUpgrade,toast}){
  const [showM,setShowM]=useState(false),[ editing,setEditing]=useState(null);
  const [form,setForm]=useState({code:"",type:"percent",value:"",minOrder:"0",maxUses:"100",expiry:"2026-12-31"});
  if(plan!=="premium")return <Wall feature="Vouchers & Discounts" onUpgrade={onUpgrade}/>;
  const openAdd=()=>{setEditing(null);setForm({code:"",type:"percent",value:"",minOrder:"0",maxUses:"100",expiry:"2026-12-31"});setShowM(true);};
  const openEdit=v=>{setEditing(v);setForm({code:v.code,type:v.type,value:String(v.value),minOrder:String(v.minOrder),maxUses:String(v.maxUses),expiry:v.expiry});setShowM(true);};
  const save=()=>{
    if(!form.code.trim()||!form.value){toast("Code and value required","warn");return;}
    if(Number(form.value)<=0){toast("Value must be greater than 0","warn");return;}
    if(form.type==="percent"&&Number(form.value)>100){toast("Percentage cannot exceed 100","warn");return;}
    if(editing)setVouchers(vs=>vs.map(v=>v.id===editing.id?{...v,...form,value:Number(form.value),minOrder:Number(form.minOrder),maxUses:Number(form.maxUses)}:v));
    else setVouchers(vs=>[...vs,{...form,id:Date.now(),uses:0,active:true,value:Number(form.value),minOrder:Number(form.minOrder),maxUses:Number(form.maxUses)}]);
    toast(editing?"Voucher updated":"Voucher created","ok");setShowM(false);
  };
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{margin:0,fontWeight:800,fontSize:21}}>Vouchers & Discounts</h2>
        <button onClick={openAdd} style={S.btn("linear-gradient(135deg,#7c3aed,#2563eb)")}><Plus size={13}/>Create Voucher</button>
      </div>
      <div style={S.card}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:"2px solid #f1f5f9"}}>{["Code","Type","Value","Min Order","Uses","Expiry","Active","Actions"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>{vouchers.map(v=>(
            <tr key={v.id} style={{borderBottom:"1px solid #f8fafc",opacity:v.active?1:.5}}>
              <td style={{...S.td,fontWeight:700,fontFamily:"monospace",letterSpacing:1,fontSize:12}}>{v.code}</td>
              <td style={S.td}><span style={{background:"#f1f5f9",padding:"2px 9px",borderRadius:7,fontSize:12}}>{v.type}</span></td>
              <td style={{...S.td,fontWeight:700,color:"#059669"}}>{v.type==="percent"?`${v.value}%`:ksh(v.value)}</td>
              <td style={S.td}>{v.minOrder>0?ksh(v.minOrder):"None"}</td>
              <td style={S.td}><span style={{color:v.uses>=v.maxUses?"#dc2626":"#374151"}}>{v.uses}/{v.maxUses}</span></td>
              <td style={{...S.td,fontSize:12,color:v.expiry<today()?"#dc2626":"#374151"}}>{v.expiry}</td>
              <td style={S.td}>
                <button onClick={()=>setVouchers(vs=>vs.map(x=>x.id===v.id?{...x,active:!x.active}:x))} style={{width:36,height:20,borderRadius:10,border:"none",cursor:"pointer",background:v.active?"#7c3aed":"#e2e8f0",position:"relative",flexShrink:0}}>
                  <div style={{width:14,height:14,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:v.active?19:3,transition:"left .2s"}}/>
                </button>
              </td>
              <td style={S.td}><div style={{display:"flex",gap:5}}>
                <button onClick={()=>openEdit(v)} style={{...S.btn("#ede9fe","#7c3aed"),padding:"4px 8px"}}><Edit2 size={12}/></button>
                <button onClick={()=>{setVouchers(vs=>vs.filter(x=>x.id!==v.id));toast("Deleted","ok");}} style={{...S.btn("#fef2f2","#dc2626"),padding:"4px 8px"}}><Trash2 size={12}/></button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
        {!vouchers.length&&<Empty Icon={Tag} msg="No vouchers created"/>}
      </div>
      <div style={{...S.card,marginTop:14,background:"#f5f3ff",border:"1px solid #e9d5ff"}}>
        <div style={{fontSize:13,fontWeight:700,color:"#4c1d95",marginBottom:8}}>Active Voucher Codes (use these in POS)</div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {vouchers.filter(v=>v.active&&v.uses<v.maxUses&&v.expiry>=today()).length===0
            ?<span style={{fontSize:13,color:"#94a3b8"}}>No active vouchers</span>
            :vouchers.filter(v=>v.active&&v.uses<v.maxUses&&v.expiry>=today()).map(v=>(
              <span key={v.id} style={{background:"#fff",border:"1px dashed #7c3aed",color:"#7c3aed",padding:"4px 12px",borderRadius:7,fontSize:13,fontFamily:"monospace",fontWeight:700}}>
                {v.code} — {v.type==="percent"?`${v.value}% off`:ksh(v.value)+` off`}
              </span>
            ))
          }
        </div>
      </div>
      {showM&&<Modal onClose={()=>setShowM(false)}>
        <MH title={editing?"Edit Voucher":"Create Voucher"} onClose={()=>setShowM(false)}/>
        <FLD label="Code *" value={form.code} onChange={v=>setForm(f=>({...f,code:v.toUpperCase()}))} ph="e.g. SAVE20"/>
        <FLD label="Type" value={form.type} onChange={v=>setForm(f=>({...f,type:v}))} opts={["percent","fixed"]}/>
        <FLD label={form.type==="percent"?"Discount % *":"Discount Amount (KSh) *"} value={form.value} onChange={v=>setForm(f=>({...f,value:v}))} type="number"/>
        <FLD label="Minimum Order (KSh)" value={form.minOrder} onChange={v=>setForm(f=>({...f,minOrder:v}))} type="number"/>
        <FLD label="Max Uses" value={form.maxUses} onChange={v=>setForm(f=>({...f,maxUses:v}))} type="number"/>
        <FLD label="Expiry Date" value={form.expiry} onChange={v=>setForm(f=>({...f,expiry:v}))} type="date"/>
        <div style={{display:"flex",gap:9,marginTop:6}}>
          <button onClick={()=>setShowM(false)} style={{...S.btn("#f1f5f9","#374151"),flex:1,justifyContent:"center"}}>Cancel</button>
          <button onClick={save} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),flex:1,justifyContent:"center"}}>Save</button>
        </div>
      </Modal>}
    </div>
  );
}

function Analytics({orders,expenses,products,plan,onUpgrade}){
  if(plan!=="premium")return <Wall feature="Advanced Analytics" onUpgrade={onUpgrade}/>;
  const totR=orders.filter(o=>!o.returned).reduce((s,o)=>s+o.total,0);
  const totE=expenses.reduce((s,e)=>s+e.amount,0);
  const payD=["Cash","M-Pesa","Card"].map(m=>({name:m,value:orders.filter(o=>o.method===m&&!o.returned).reduce((s,o)=>s+o.total,0)})).filter(x=>x.value>0);
  const monthly=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    .map((month,i)=>({month,revenue:orders.filter(o=>{const d=new Date(o.date);return d.getMonth()===i&&!o.returned;}).reduce((s,o)=>s+o.total,0)}))
    .filter(x=>x.revenue>0);
  const week=[...Array(7)].map((_,i)=>{
    const d=new Date();d.setDate(d.getDate()-6+i);const ds=d.toISOString().split("T")[0];
    return{day:d.toLocaleDateString("en",{weekday:"short"}),revenue:orders.filter(o=>o.date===ds&&!o.returned).reduce((s,o)=>s+o.total,0),expenses:expenses.filter(e=>e.date===ds).reduce((s,e)=>s+e.amount,0)};
  });
  const ps={};orders.forEach(o=>o.items.forEach(it=>{ps[it.name]=(ps[it.name]||0)+it.qty*it.price;}));
  const top=Object.entries(ps).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,value])=>({name,value}));
  return(
    <div style={{padding:20}}>
      <h2 style={{margin:"0 0 18px",fontWeight:800,fontSize:21}}>Analytics</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:13,marginBottom:18}}>
        <SCrd label="Total Revenue" val={ksh(totR)} Icon={TrendingUp} color="#7c3aed"/>
        <SCrd label="Total Expenses" val={ksh(totE)} Icon={ArrowDownCircle} color="#db2777"/>
        <SCrd label="Net Profit" val={ksh(totR-totE)} Icon={DollarSign} color={totR-totE>=0?"#059669":"#dc2626"}/>
        <SCrd label="Avg Order" val={ksh(orders.length?Math.round(totR/orders.length):0)} Icon={ShoppingCart} color="#2563eb"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:16}}>
        <div style={S.card}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>Revenue vs Expenses — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={week}>
              <XAxis dataKey="day" tick={{fontSize:11}}/><YAxis tick={{fontSize:10}}/><Tooltip formatter={v=>ksh(v)}/>
              <Bar dataKey="revenue" fill="#7c3aed" radius={[4,4,0,0]} name="Revenue"/>
              <Bar dataKey="expenses" fill="#db2777" radius={[4,4,0,0]} name="Expenses"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={S.card}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>Payment Methods</h3>
          {payD.length>0
            ?<ResponsiveContainer width="100%" height={190}><PieChart><Pie data={payD} cx="50%" cy="50%" outerRadius={72} dataKey="value" label={({name,percent})=>`${name} ${Math.round(percent*100)}%`} labelLine={false}>{payD.map((_,i)=><Cell key={i} fill={PC[i]}/>)}</Pie><Tooltip formatter={v=>ksh(v)}/></PieChart></ResponsiveContainer>
            :<Empty Icon={BarChart2} msg="No sales data"/>}
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={S.card}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>Monthly Revenue</h3>
          {monthly.length>0
            ?<ResponsiveContainer width="100%" height={180}><BarChart data={monthly}><XAxis dataKey="month" tick={{fontSize:11}}/><YAxis tick={{fontSize:10}}/><Tooltip formatter={v=>ksh(v)}/><Bar dataKey="revenue" fill="#2563eb" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer>
            :<Empty Icon={BarChart2} msg="No monthly data yet"/>}
        </div>
        <div style={S.card}>
          <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>P&L Summary</h3>
          {[["Total Revenue",ksh(totR),"#059669"],["Total Expenses",ksh(totE),"#dc2626"],["Net Profit / Loss",ksh(totR-totE),totR-totE>=0?"#059669":"#dc2626"],
            ["Profit Margin",totR?`${Math.round((totR-totE)/totR*100)}%`:"N/A","#7c3aed"],
            ["Total Orders",orders.length,"#2563eb"],["Returned",orders.filter(o=>o.returned).length,"#d97706"]
          ].map(([l,v,col])=>(
            <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f1f5f9"}}>
              <span style={{fontSize:13,color:"#64748b"}}>{l}</span><span style={{fontSize:13,fontWeight:700,color:col}}>{v}</span>
            </div>
          ))}
        </div>
      </div>
      {top.length>0&&<div style={{...S.card,marginTop:16}}>
        <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>Top Products by Revenue</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={top} layout="vertical">
            <XAxis type="number" tick={{fontSize:10}}/><YAxis type="category" dataKey="name" tick={{fontSize:11}} width={150}/>
            <Tooltip formatter={v=>ksh(v)}/><Bar dataKey="value" fill="#7c3aed" radius={[0,4,4,0]} name="Revenue"/>
          </BarChart>
        </ResponsiveContainer>
      </div>}
    </div>
  );
}

function UsersPage({users,setUsers,currentUser,plan,onUpgrade,toast}){
  const [showM,setShowM]=useState(false);
  const [form,setForm]=useState({name:"",username:"",role:"cashier"});
  if(plan!=="premium")return <Wall feature="User Management & Role Access" onUpgrade={onUpgrade}/>;
  const save=()=>{
    if(!form.name.trim()||!form.username.trim()){toast("Name and username required","warn");return;}
    if(users.find(u=>u.username.toLowerCase()===form.username.toLowerCase())){toast("Username already taken","err");return;}
    setUsers(us=>[...us,{...form,id:Date.now(),status:"active"}]);
    toast("User added","ok");setShowM(false);setForm({name:"",username:"",role:"cashier"});
  };
  return(
    <div style={{padding:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{margin:0,fontWeight:800,fontSize:21}}>Users & Access</h2>
        {currentUser.role==="admin"&&<button onClick={()=>setShowM(true)} style={S.btn("linear-gradient(135deg,#7c3aed,#2563eb)")}><UserPlus size={13}/>Add User</button>}
      </div>
      <div style={{...S.card,marginBottom:14,background:"#f5f3ff",border:"1px solid #e9d5ff"}}>
        <div style={{fontSize:13,fontWeight:700,color:"#4c1d95",marginBottom:8}}>Role Permissions</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
          {[["admin","Full access to all features"],["manager","All except User Management"],["cashier","Dashboard, POS & Orders only"]].map(([r,desc])=>(
            <div key={r} style={{background:"#fff",borderRadius:8,padding:"10px 12px"}}>
              <div style={{marginBottom:4}}>{rBadge(r)}</div>
              <div style={{fontSize:12,color:"#64748b"}}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={S.card}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{borderBottom:"2px solid #f1f5f9"}}>{["User","Username","Role","Status","Actions"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>{users.map(u=>(
            <tr key={u.id} style={{borderBottom:"1px solid #f8fafc"}}>
              <td style={{...S.td,fontWeight:600}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,#7c3aed,#2563eb)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#fff",flexShrink:0}}>{u.name[0]}</div>
                  {u.name}{u.id===currentUser.id&&<span style={{fontSize:11,color:"#7c3aed",fontWeight:600}}>(you)</span>}
                </div>
              </td>
              <td style={{...S.td,color:"#64748b"}}>@{u.username}</td>
              <td style={S.td}>{rBadge(u.role)}</td>
              <td style={S.td}><span style={{background:u.status==="active"?"#f0fdf4":"#fef2f2",color:u.status==="active"?"#16a34a":"#dc2626",padding:"2px 9px",borderRadius:99,fontSize:11}}>{u.status}</span></td>
              <td style={S.td}>
                {currentUser.role==="admin"&&u.id!==currentUser.id&&(
                  <div style={{display:"flex",gap:5}}>
                    <button onClick={()=>setUsers(us=>us.map(x=>x.id===u.id?{...x,status:x.status==="active"?"inactive":"active"}:x))} style={{...S.btn("#f1f5f9","#374151"),padding:"4px 9px",fontSize:11}}>
                      {u.status==="active"?"Deactivate":"Activate"}
                    </button>
                    <button onClick={()=>{setUsers(us=>us.filter(x=>x.id!==u.id));toast("User removed","ok");}} style={{...S.btn("#fef2f2","#dc2626"),padding:"4px 8px"}}><Trash2 size={11}/></button>
                  </div>
                )}
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {showM&&<Modal onClose={()=>setShowM(false)}>
        <MH title="Add User" onClose={()=>setShowM(false)}/>
        <FLD label="Full Name *" value={form.name} onChange={v=>setForm(f=>({...f,name:v}))} ph="e.g. John Doe"/>
        <FLD label="Username *" value={form.username} onChange={v=>setForm(f=>({...f,username:v.toLowerCase().replace(/\s/g,"")}))} ph="e.g. johndoe"/>
        <FLD label="Role" value={form.role} onChange={v=>setForm(f=>({...f,role:v}))} opts={["cashier","manager","admin"]}/>
        <div style={{background:"#f8fafc",borderRadius:8,padding:10,marginBottom:13,fontSize:12,color:"#64748b"}}>
          Default password: <strong style={{color:"#374151"}}>{form.username||"username"}123</strong>
        </div>
        <div style={{display:"flex",gap:9}}>
          <button onClick={()=>setShowM(false)} style={{...S.btn("#f1f5f9","#374151"),flex:1,justifyContent:"center"}}>Cancel</button>
          <button onClick={save} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),flex:1,justifyContent:"center"}}>Add User</button>
        </div>
      </Modal>}
    </div>
  );
}

function SettingsPage({settings,setSettings,plan,onUpgrade,onDowngrade,toast}){
  const [form,setForm]=useState({...settings});
  const [saved,setSaved]=useState(false);
  const save=()=>{setSettings({...form});setSaved(true);toast("Settings saved","ok");setTimeout(()=>setSaved(false),2000);};
  return(
    <div style={{padding:20}}>
      <h2 style={{margin:"0 0 20px",fontWeight:800,fontSize:21}}>Settings</h2>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={S.card}>
          <h3 style={{margin:"0 0 14px",fontSize:14,fontWeight:700}}>Business Information</h3>
          <FLD label="Business Name" value={form.bname} onChange={v=>setForm(f=>({...f,bname:v}))} ph="Your business name"/>
          <FLD label="Address" value={form.address} onChange={v=>setForm(f=>({...f,address:v}))} ph="Business address"/>
          <FLD label="Phone Number" value={form.phone} onChange={v=>setForm(f=>({...f,phone:v}))} ph="+254 700 000000"/>
          <FLD label="Receipt Footer Message" value={form.footer} onChange={v=>setForm(f=>({...f,footer:v}))} ph="Thank you message…"/>
          <button onClick={save} style={{...S.btn(saved?"#059669":"linear-gradient(135deg,#7c3aed,#2563eb)"),marginTop:4}}><Check size={13}/>{saved?"Saved!":"Save Changes"}</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={S.card}>
            <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>Tax / VAT Settings</h3>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <div><div style={{fontSize:13,fontWeight:600}}>Enable Tax</div><div style={{fontSize:11,color:"#64748b"}}>Applied to all POS sales</div></div>
              <button onClick={()=>setForm(f=>({...f,taxOn:!f.taxOn}))} style={{width:40,height:22,borderRadius:11,border:"none",cursor:"pointer",background:form.taxOn?"#7c3aed":"#e2e8f0",position:"relative",flexShrink:0}}>
                <div style={{width:16,height:16,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:form.taxOn?21:3,transition:"left .2s"}}/>
              </button>
            </div>
            {form.taxOn&&<>
              <FLD label="Tax Rate (%)" value={String(form.taxRate)} onChange={v=>setForm(f=>({...f,taxRate:Number(v)}))} type="number"/>
              <div style={{background:"#f0fdf4",borderRadius:8,padding:"8px 11px",fontSize:12,color:"#166534"}}>
                At {form.taxRate}%, a KSh 1,000 sale adds KSh {Math.round(1000*form.taxRate/100)} tax.
              </div>
            </>}
          </div>
          <div style={S.card}>
            <h3 style={{margin:"0 0 12px",fontSize:14,fontWeight:700}}>Subscription</h3>
            <div style={{display:"flex",alignItems:"center",gap:11,marginBottom:13}}>
              <div style={{background:plan==="premium"?"#ede9fe":"#f1f5f9",padding:9,borderRadius:9}}>{plan==="premium"?<Crown size={18} color="#7c3aed"/>:<ShoppingBag size={18} color="#64748b"/>}</div>
              <div><div style={{fontWeight:800,fontSize:15}}>{PLANS[plan].name}</div><div style={{fontSize:12,color:"#64748b"}}>{PLANS[plan].price}</div></div>
            </div>
            {plan!=="premium"
              ?<button onClick={onUpgrade} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:11}}><Crown size={13}/>Upgrade — KSh 2,999/mo</button>
              :<><div style={{background:"#f0fdf4",borderRadius:8,padding:"8px 11px",fontSize:12,color:"#166534",marginBottom:10,display:"flex",gap:6,alignItems:"center"}}><CheckCircle size={13}/>Premium active · Next billing: July 4, 2026</div>
              <button onClick={onDowngrade} style={{...S.btn("#fef2f2","#dc2626"),width:"100%",justifyContent:"center",fontSize:12}}>Cancel Subscription</button></>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App(){
  const [phase,setPhase]=useState("pricing");
  const [plan,setPlan]=useState("basic");
  const [user,setUser]=useState(null);
  const [page,setPage]=useState("dashboard");
  const [toastList,setToastList]=useState([]);
  const [showUpgrade,setShowUpgrade]=useState(false);

  const [products,setProducts]=useState(SEED.products);
  const [customers,setCustomers]=useState(SEED.customers);
  const [orders,setOrders]=useState(SEED.orders);
  const [expenses,setExpenses]=useState(SEED.expenses);
  const [suppliers,setSuppliers]=useState(SEED.suppliers);
  const [branches,setBranches]=useState(SEED.branches);
  const [vouchers,setVouchers]=useState(SEED.vouchers);
  const [users,setUsers]=useState(SEED.users);
  const [settings,setSettings]=useState(SEED.settings);
  const [shift,setShift]=useState({...EMPTY_SHIFT});

  const toast=useCallback((msg,type="ok")=>{
    const id=Date.now()+Math.random();
    setToastList(ts=>[...ts,{id,msg,type}]);
    setTimeout(()=>setToastList(ts=>ts.filter(t=>t.id!==id)),3800);
  },[]);

  const handlePlanSelect=p=>{setPlan(p);if(p==="premium")setPhase("payment");else setPhase("login");};
  const handlePayDone=()=>setPhase("login");
  const handleLogin=u=>{setUser(u);setPhase("app");toast(`Welcome, ${u.name}!`,"ok");};
  const handleLogout=()=>{setUser(null);setPhase("login");setPage("dashboard");setShift({...EMPTY_SHIFT});};
  const handleUpgrade=()=>setShowUpgrade(true);
  const handleUpgradeDone=()=>{setShowUpgrade(false);setPlan("premium");toast("Welcome to Premium! All features unlocked 🎉","ok");};
  const handleDowngrade=()=>{setPlan("basic");toast("Subscription cancelled. Plan changed to Basic.","inf");};

  const canAccess=useCallback(id=>{
    if(!user)return false;
    if(user.role==="admin")return true;
    if(user.role==="manager")return id!=="users";
    return ["dashboard","pos","orders"].includes(id);
  },[user]);

  const NAV=[
    ["dashboard","Dashboard",Home],
    ["pos","POS",ShoppingCart],
    ["products","Products",Package],
    ["orders","Orders",FileText],
    ["customers","Customers",Users],
    ["expenses","Expenses",ArrowDownCircle],
    ["suppliers","Suppliers",Truck],
    ["branches","Branches",GitBranch],
    ["vouchers","Vouchers",Tag],
    ["analytics","Analytics",BarChart2],
    ["users","Users",Shield],
    ["settings","Settings",Settings],
  ];
  const PREM_PAGES=["customers","expenses","suppliers","branches","vouchers","analytics","users"];

  const CSS=`@keyframes spin{to{transform:rotate(360deg)}}@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}*{box-sizing:border-box}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#e2e8f0;border-radius:4px}input,select,textarea{font-family:inherit}`;

  if(phase==="pricing")return <><style>{CSS}</style><Toasts list={toastList}/><Pricing onSelect={handlePlanSelect}/></>;
  if(phase==="payment")return <><style>{CSS}</style><Toasts list={toastList}/><PayPage onDone={handlePayDone} onBack={()=>setPhase("pricing")}/></>;
  if(phase==="login")return <><style>{CSS}</style><Toasts list={toastList}/><Login onLogin={handleLogin} plan={plan}/></>;

  return(
    <div style={{display:"flex",height:"100vh",background:"#f8fafc",overflow:"hidden",fontFamily:"'Segoe UI',system-ui,sans-serif"}}>
      <style>{CSS}</style>
      <Toasts list={toastList}/>
      {showUpgrade&&<UpgradeModal onDone={handleUpgradeDone} onClose={()=>setShowUpgrade(false)}/>}

      <div style={{width:196,background:"#fff",borderRight:"1px solid #f1f5f9",display:"flex",flexDirection:"column",flexShrink:0,overflow:"hidden"}}>
        <div style={{padding:"13px 11px 8px",display:"flex",alignItems:"center",gap:8}}>
          <div style={{background:"linear-gradient(135deg,#7c3aed,#2563eb)",width:28,height:28,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><ShoppingBag size={13} color="#fff"/></div>
          <div><div style={{fontWeight:900,fontSize:13,color:"#1e293b"}}>SwiftPOS</div><div style={{fontSize:9,color:plan==="premium"?"#7c3aed":"#94a3b8",fontWeight:700,textTransform:"uppercase",letterSpacing:.5}}>{PLANS[plan].name}</div></div>
        </div>

        <nav style={{flex:1,padding:"4px 5px",overflowY:"auto"}}>
          {NAV.map(([id,label,Icon])=>{
            const premLocked=PREM_PAGES.includes(id)&&plan==="basic";
            const roleLocked=!canAccess(id);
            return(
              <button key={id} onClick={()=>!roleLocked&&setPage(id)}
                style={{width:"100%",display:"flex",alignItems:"center",gap:7,padding:"7px 9px",borderRadius:7,border:"none",
                  cursor:roleLocked?"not-allowed":"pointer",fontWeight:600,fontSize:12,
                  background:page===id?"#ede9fe":"transparent",
                  color:page===id?"#7c3aed":"#64748b",marginBottom:1,opacity:roleLocked?.4:1}}>
                <Icon size={13}/><span style={{flex:1,textAlign:"left"}}>{label}</span>
                {premLocked&&!roleLocked&&<Crown size={9} color="#7c3aed" style={{opacity:.7}}/>}
                {roleLocked&&<Lock size={9} color="#94a3b8"/>}
              </button>
            );
          })}
        </nav>

        {plan==="basic"&&(
          <div style={{padding:"6px 8px",borderTop:"1px solid #f1f5f9"}}>
            <button onClick={handleUpgrade} style={{...S.btn("linear-gradient(135deg,#7c3aed,#2563eb)"),width:"100%",justifyContent:"center",padding:"7px",fontSize:11}}>
              <Crown size={11}/>Upgrade to Premium
            </button>
          </div>
        )}

        <div style={{padding:"8px 11px",borderTop:"1px solid #f1f5f9"}}>
          <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:7}}>
            <div style={{width:24,height:24,borderRadius:"50%",background:"linear-gradient(135deg,#7c3aed,#2563eb)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff",flexShrink:0}}>{user?.name[0]}</div>
            <div style={{flex:1,overflow:"hidden"}}>
              <div style={{fontSize:11,fontWeight:700,color:"#1e293b",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user?.name}</div>
              <div style={{fontSize:9}}>{rBadge(user?.role)}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={{...S.btn("#fef2f2","#dc2626"),width:"100%",justifyContent:"center",padding:"6px",fontSize:11}}>
            <LogOut size={11}/>Sign Out
          </button>
        </div>
      </div>

      <div style={{flex:1,overflowY:page==="pos"?"hidden":"auto",overflowX:"hidden"}}>
        {page==="dashboard"&&<Dashboard orders={orders} products={products} expenses={expenses} plan={plan} onUpgrade={handleUpgrade}/>}
        {page==="pos"&&<POS products={products} setProducts={setProducts} customers={customers} setCustomers={setCustomers} orders={orders} setOrders={setOrders} vouchers={vouchers} setVouchers={setVouchers} shift={shift} setShift={setShift} user={user} settings={settings} plan={plan} toast={toast}/>}
        {page==="products"&&<Products products={products} setProducts={setProducts} plan={plan} onUpgrade={handleUpgrade} toast={toast}/>}
        {page==="orders"&&<Orders orders={orders} setOrders={setOrders} setProducts={setProducts} plan={plan} toast={toast}/>}
        {page==="customers"&&<Customers customers={customers} setCustomers={setCustomers} orders={orders} plan={plan} onUpgrade={handleUpgrade} toast={toast}/>}
        {page==="expenses"&&<Expenses expenses={expenses} setExpenses={setExpenses} plan={plan} onUpgrade={handleUpgrade} user={user} toast={toast}/>}
        {page==="suppliers"&&<Suppliers suppliers={suppliers} setSuppliers={setSuppliers} plan={plan} onUpgrade={handleUpgrade} toast={toast}/>}
        {page==="branches"&&<Branches branches={branches} setBranches={setBranches} plan={plan} onUpgrade={handleUpgrade} toast={toast}/>}
        {page==="vouchers"&&<Vouchers vouchers={vouchers} setVouchers={setVouchers} plan={plan} onUpgrade={handleUpgrade} toast={toast}/>}
        {page==="analytics"&&<Analytics orders={orders} expenses={expenses} products={products} plan={plan} onUpgrade={handleUpgrade}/>}
        {page==="users"&&<UsersPage users={users} setUsers={setUsers} currentUser={user} plan={plan} onUpgrade={handleUpgrade} toast={toast}/>}
        {page==="settings"&&<SettingsPage settings={settings} setSettings={setSettings} plan={plan} onUpgrade={handleUpgrade} onDowngrade={handleDowngrade} toast={toast}/>}
      </div>
    </div>
  );
}
