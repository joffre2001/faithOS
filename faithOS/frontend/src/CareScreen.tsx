import { currentLocale } from "./i18n";
import { useEffect, useState } from "react";
import { CalendarX2, Inbox, MessageSquare, Send } from "lucide-react";
import { api, type Absence, type MessageContact } from "./api";
import { CareMessages } from "./CareMessages";
import type { Language } from "./i18n";

const staffRoles = ["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "LEADER"];
const roleLabel: Record<string, string> = { SUPER_ADMIN:"Super admin", CHURCH_ADMIN:"Church admin", PASTOR:"Pastor", LEADER:"Leader", MEMBER:"Member" };

export function CareScreen({ role, userId, language }: { role:string; userId:number; language:Language }) {
  const staff = staffRoles.includes(role);
  const today = new Date().toISOString().slice(0,10);
  const [absences,setAbsences] = useState<Absence[]>([]);
  const [contacts,setContacts] = useState<MessageContact[]>([]);
  const [date,setDate] = useState(today);
  const [reason,setReason] = useState("");
  const [error,setError] = useState("");
  const [saving,setSaving] = useState(false);

  async function load() {
    setError("");
    try {
      const [absenceData,contactData] = await Promise.all([staff ? api.absences() : api.absencesMine(),api.messageContacts()]);
      setAbsences(absenceData); setContacts(contactData);
    } catch (value) { setError(value instanceof Error ? value.message : "Unable to load member care."); }
  }
  useEffect(()=>{ void load(); },[role]);

  async function submitAbsence(event:React.FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    try { await api.submitAbsence(date,reason); setReason(""); await load(); }
    catch (error) { setError(error instanceof Error ? error.message : "Unable to send reason."); }
    finally { setSaving(false); }
  }
  async function acknowledge(id:number) {
    try { await api.acknowledgeAbsence(id); await load(); }
    catch (error) { setError(error instanceof Error ? error.message : "Unable to acknowledge reason."); }
  }
  const formatDate=(value:string)=>new Date(`${value}T12:00:00`).toLocaleDateString(currentLocale(),{day:"2-digit",month:"short",year:"numeric"});

  return <>
    <header className="page-heading"><div><span className="eyebrow">Member care</span><h1>Stay connected</h1><p>Talk privately with church members and communicate an absence.</p></div></header>
    {error&&<div className="form-error" role="alert">{error}</div>}
    <section className="care-layout">
      <article className="card care-panel">
        <header className="care-panel-header"><span className="care-panel-icon"><CalendarX2/></span><div><h2>{staff?"Absence motivations":"Cannot attend?"}</h2><p>{staff?"Review reasons shared by church members.":"Share a brief reason so your leaders can care for you and follow up when needed."}</p></div></header>
        {!staff&&<form className="absence-form" onSubmit={submitAbsence}><label>Date<input type="date" required value={date} onChange={event=>setDate(event.target.value)}/></label><label>Reason<textarea required maxLength={2000} rows={4} value={reason} onChange={event=>setReason(event.target.value)} placeholder="Tell your church why you cannot attend…"/></label><button className="primary" disabled={saving}><Send size={16}/>{saving?"Sending…":"Send reason"}</button></form>}
        <section className="absence-history"><h3>{staff?"Absence motivations":"Your submitted reasons"}</h3>{absences.length===0?<div className="care-empty"><Inbox/><span>No absence reasons yet</span></div>:<div className="absence-list">{absences.map(item=><article className="absence-item" key={item.id}><div className="absence-item-header"><b>{staff?item.memberName:formatDate(item.absenceDate)}</b>{staff&&<time>{formatDate(item.absenceDate)}</time>}</div><p>{item.reason}</p><footer className="absence-item-footer"><span className={`care-status ${item.status.toLowerCase()}`}>{item.status==="ACKNOWLEDGED"?"Acknowledged":"Submitted"}</span>{staff&&item.status==="SUBMITTED"&&<button className="text-button" onClick={()=>void acknowledge(item.id)}>Acknowledge</button>}</footer></article>)}</div>}</section>
      </article>
      <article className="card care-panel">
        <header className="care-panel-header"><span className="care-panel-icon green"><MessageSquare/></span><div><h2>Private messages</h2><p>Select a church leader to start a private conversation.</p></div></header>
        <CareMessages contacts={contacts} userId={userId} roleLabel={roleLabel} onError={setError}/>
      </article>
    </section>
  </>;
}
