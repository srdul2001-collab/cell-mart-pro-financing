"use client";

import { useEffect, useState } from "react";
import { Activity, ArrowDownLeft, ArrowUpRight, Banknote, Boxes, BriefcaseBusiness, CalendarClock, ChartNoAxesCombined, CircleAlert, CreditCard, FileText, LayoutDashboard, LogOut, Menu, Package, Plus, Settings, ShieldCheck, Smartphone, Users, Wallet, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Profile = { full_name: string | null; role: string };
type Counts = { customers: number; phones: number; sales: number; payments: number; overdue: number };
const nav = [
  { label: "Overview", icon: LayoutDashboard }, { label: "Customers", icon: Users },
  { label: "iPhone Inventory", icon: Smartphone }, { label: "Credit Sales", icon: CreditCard },
  { label: "Installments", icon: CalendarClock }, { label: "Payments", icon: Wallet },
  { label: "Investors", icon: BriefcaseBusiness }, { label: "Expenses", icon: Banknote },
  { label: "Reports", icon: ChartNoAxesCombined }, { label: "Settings", icon: Settings },
];
const money = (n: number) => new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 }).format(n || 0);

export default function Home() {
  const [ready, setReady] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [profile, setProfile] = useState(null);
  const [counts, setCounts] = useState({ customers: 0, phones: 0, sales: 0, payments: 0, overdue: 0 });
  const [paidTotal, setPaidTotal] = useState(0);
  const [saleTotal, setSaleTotal] = useState(0);
  const [section, setSection] = useState("Overview");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  async function loadDashboard() {
    if (!supabase) return;
    setLoading(true);
    const [customers, phones, sales, payments, overdue, paid, saleValue] = await Promise.all([
      supabase.from("customers").select("id", { count: "exact", head: true }),
      supabase.from("iphone_inventory").select("id", { count: "exact", head: true }).eq("status", "available"),
      supabase.from("credit_sales").select("id", { count: "exact", head: true }),
      supabase.from("payments").select("id", { count: "exact", head: true }).eq("status", "verified"),
      supabase.from("installments").select("id", { count: "exact", head: true }).eq("status", "overdue"),
      supabase.from("payments").select("amount").eq("status", "verified"),
      supabase.from("credit_sales").select("total_payable").in("status", ["active", "completed"]),
    ]);
    setCounts({ customers: customers.count || 0, phones: phones.count || 0, sales: sales.count || 0, payments: payments.count || 0, overdue: overdue.count || 0 });
    setPaidTotal((paid.data || []).reduce((s, r) => s + Number(r.amount || 0), 0));
    setSaleTotal((saleValue.data || []).reduce((s, r) => s + Number(r.total_payable || 0), 0));
    setLoading(false);
  }

  useEffect(() => {
    let alive = true;
    async function init() {
      if (!supabase) { setReady(true); return; }
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      if (data.session?.user) await verifyUser(data.session.user.email || "");
      setReady(true);
      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) void verifyUser(session.user.email || "");
        else { setProfile(null); setUserEmail(""); }
      });
      return () => listener.subscription.unsubscribe();
    }
    void init();
    return () => { alive = false; };
  }, []);

  async function verifyUser(address: string) {
    if (!supabase) return;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { data, error: profileError } = await supabase.from("profiles").select("full_name, role").eq("user_id", auth.user.id).single();
    if (profileError || !data || data.role !== "admin") {
      await supabase.auth.signOut();
      setError("This account does not have administrator access. Please contact the system owner.");
      return;
    }
    setProfile(data); setUserEmail(address); await loadDashboard();
  }
  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
  }
  async function signOut() { await supabase?.auth.signOut(); setProfile(null); }

  if (!ready) return null;
  if (!supabase) return null;
  if (!profile) return null;

  const cards = [
    { title: "Total customers", value: counts.customers.toString(), note: "Registered customer records", icon: Users, tone: "blue" },
    { title: "Available iPhones", value: counts.phones.toString(), note: "Ready for a credit sale", icon: Smartphone, tone: "violet" },
    { title: "Credit sales", value: counts.sales.toString(), note: "All recorded agreements", icon: CreditCard, tone: "cyan" },
    { title: "Overdue installments", value: counts.overdue.toString(), note: "Require follow-up", icon: CircleAlert, tone: "amber" },
  ];
  return null;
                                          }
