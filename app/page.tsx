"use client";
import { useEffect, useState } from "react";
import { Activity, CreditCard, LayoutDashboard, LogOut, Menu, Smartphone, Users, Wallet } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Profile = { full_name: string | null; role: string };
export default function Home() {
  const [ready,setReady]=useState(false), [profile,setProfile]=useState&lt;Profile|null&gt;(null);
  const [email,setEmail]=useState(""), [password,setPassword]=useState(""), [error,setError]=useState("");
  const [section,setSection]=useState("Overview"), [counts,setCounts]=useState({customers:0,phones:0,sales:0,payments:0}), [paid,setPaid]=useState(0);
  async function refresh(){
    if(!supabase)return;
    const [c,p,s,v,amounts]=await Promise.all([
      supabase.from("customers").select("id",{count:"exact",head:true}),
      supabase.from("iphone_inventory").select("id",{count:"exact",head:true}).eq("status","available"),
      supabase.from("credit_sales").select("id",{count:"exact",head:true}),
      supabase.from("payments").select("id",{count:"exact",head:true}).eq("status","verified"),
      supabase.from("payments").select("amount").eq("status","verified")
    ]);
    setCounts({customers:c.count||0,phones:p.count||0,sales:s.count||0,payments:v.count||0});
    setPaid((amounts.data||[]).reduce((n,r)=>n+Number(r.amount||0),0));
  }
  async function verify(){
    if(!supabase)return;
    const {data:{user}}=await supabase.auth.getUser();
    if(!user)return;
    const {data}=await supabase.from("profiles").select("full_name,role").eq("user_id",user.id).single();
    if(data?.role==="admin"){setProfile(data);void refresh();}else{await supabase.auth.signOut();setError("Administrator access is required.");}
  }
  useEffect(()=>{if(!supabase){setReady(true);return;}void supabase.auth.getSession().then(({data})=>{if(data.session)void verify();setReady(true);});const {data}=supabase.auth.onAuthStateChange((_e,s)=>{if(s)void verify();else setProfile(null);});return()=>data.subscription.unsubscribe();},[]);
  async function login(e:React.FormEvent){e.preventDefault();setError("");const {error}=await supabase!.auth.signInWithPassword({email,password});if(error)setError(error.message);}
  if(!ready)return &lt;main className="setup-screen"&gt;&lt;div className="login-card"&gt;Loading Cell Mart Pro…&lt;/div&gt;&lt;/main&gt;;
  if(!supabase)return &lt;main className="setup-screen"&gt;&lt;div className="login-card"&gt;&lt;h1&gt;Database setup required&lt;/h1&gt;&lt;p className="muted"&gt;Add the Supabase URL and publishable key to .env.local.&lt;/p&gt;&lt;/div&gt;&lt;/main&gt;;
  if(!profile)return &lt;main className="setup-screen"&gt;&lt;form className="login-card" onSubmit={login}&gt;&lt;div className="brand-mark"&gt;&lt;Smartphone/&gt;&lt;/div&gt;&lt;p className="eyebrow"&gt;CELL MART PRO FINANCING&lt;/p&gt;&lt;h1&gt;Welcome back&lt;/h1&gt;&lt;p className="muted"&gt;Sign in to your secure admin workspace.&lt;/p&gt;&lt;label&gt;Email address&lt;/label&gt;&lt;input type="email" required value={email} onChange={e=&gt;setEmail(e.target.value)}/&gt;&lt;label&gt;Password&lt;/label&gt;&lt;input type="password" required value={password} onChange={e=&gt;setPassword(e.target.value)}/&gt;{error&amp;&amp;&lt;p className="error"&gt;{error}&lt;/p&gt;}&lt;button className="primary full"&gt;Sign in securely&lt;/button&gt;&lt;/form&gt;&lt;/main&gt;;
  const links=[["Overview",LayoutDashboard],["Customers",Users],["iPhone Inventory",Smartphone],["Credit Sales",CreditCard],["Payments",Wallet]];
  const cards=[["Customers",counts.customers],["Available iPhones",counts.phones],["Credit sales",counts.sales],["Verified payments",counts.payments]];
  return &lt;main className="app-shell"&gt;&lt;aside className="sidebar"&gt;&lt;div className="brand"&gt;&lt;div className="brand-mark small"&gt;&lt;Smartphone/&gt;&lt;/div&gt;&lt;div&gt;&lt;b&gt;Cell Mart Pro&lt;/b&gt;&lt;span&gt;FINANCING&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div className="workspace-label"&gt;WORKSPACE&lt;/div&gt;&lt;nav&gt;{links.map(([name,Icon])=&gt;&lt;button className={"nav-item "+(section===name?"active":"")} key={String(name)} onClick={()=>setSection(String(name))}&gt;&lt;Icon size={18}/&gt;{String(name)}&lt;/button&gt;)}&lt;/nav&gt;&lt;div className="sidebar-bottom"&gt;&lt;button className="nav-item" onClick={()=>supabase.auth.signOut()}&gt;&lt;LogOut size={18}/&gt;Sign out&lt;/button&gt;&lt;/div&gt;&lt;/aside&gt;&lt;section className="main-area"&gt;&lt;header className="topbar"&gt;&lt;div className="crumb"&gt;Workspace / {section}&lt;/div&gt;&lt;button className="icon-btn" onClick={refresh}&gt;&lt;Activity/&gt;&lt;/button&gt;&lt;/header&gt;&lt;div className="content"&gt;&lt;div className="page-heading"&gt;&lt;div&gt;&lt;p className="eyebrow"&gt;FINANCIAL OPERATIONS&lt;/p&gt;&lt;h1&gt;{section}&lt;/h1&gt;&lt;p className="muted"&gt;Your business at a glance.&lt;/p&gt;&lt;/div&gt;&lt;span className="pill"&gt;LKR&lt;/span&gt;&lt;/div&gt;{section==="Overview"?&lt;&gt;&lt;div className="welcome-strip"&gt;&lt;div&gt;&lt;span className="live-dot"/&gt; LIVE BUSINESS OVERVIEW&lt;h2&gt;Good to see you again.&lt;/h2&gt;&lt;p&gt;Here is the latest snapshot of your financing operation.&lt;/p&gt;&lt;/div&gt;&lt;div className="strip-art"&gt;&lt;Smartphone size={64}/&gt;&lt;/div&gt;&lt;/div&gt;&lt;div className="stat-grid"&gt;{cards.map(([name,value])=&gt;&lt;div className="stat-card" key={String(name)}&gt;&lt;p&gt;{name}&lt;/p&gt;&lt;strong&gt;{value}&lt;/strong&gt;&lt;/div&gt;)}&lt;/div&gt;&lt;div className="panel"&gt;&lt;div className="panel-head"&gt;&lt;h3&gt;Financial snapshot&lt;/h3&gt;&lt;span className="pill"&gt;LKR&lt;/span&gt;&lt;/div&gt;&lt;div className="finance-row"&gt;&lt;div&gt;&lt;span&gt;Verified payments received&lt;/span&gt;&lt;b&gt;{new Intl.NumberFormat("en-LK",{style:"currency",currency:"LKR",maximumFractionDigits:0}).format(paid)}&lt;/b&gt;&lt;/div&gt;&lt;/div&gt;&lt;div className="finance-foot"&gt;&lt;span&gt;&lt;Activity size={15}/&gt; Connected to Supabase&lt;/span&gt;&lt;button onClick={refresh}&gt;Refresh data&lt;/button&gt;&lt;/div&gt;&lt;/div&gt;&lt;/&gt;:&lt;div className="panel coming-panel"&gt;&lt;h2&gt;{section}&lt;/h2&gt;&lt;p className="muted"&gt;This module is planned for the next development phase. Its database workflows are not implemented yet.&lt;/p&gt;&lt;button className="secondary" onClick={()=>setSection("Overview")}&gt;Back to overview&lt;/button&gt;&lt;/div&gt;}&lt;footer&gt;© 2026 Cell Mart Pro Financing&lt;/footer&gt;&lt;/div&gt;&lt;/section&gt;&lt;/main&gt;;
    }
