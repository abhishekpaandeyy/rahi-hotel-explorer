import React, {useState} from 'react';

function localDate(offset) {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()+offset)).toISOString().slice(0,10);
}
const money = n => '₹'+n.toLocaleString('en-IN');

export default function Booking({hotel, onClose}) {
  const [start, setStart] = useState(localDate(0));
  const [end, setEnd] = useState(localDate(1));
  const [guests, setGuests] = useState('2');
  const [confirmed, setConfirmed] = useState(false);
  const nights = (Date.parse(end)-Date.parse(start))/86400000;
  const total = nights * Number(hotel.price);
  const summary = nights>0 ? nights+' night'+(nights===1?'':'s')+' × '+money(Number(hotel.price))+' = '+money(total) : 'Choose a later checkout date';
  if (confirmed) return <section role="status">
    <h3>Demo booking confirmed</h3>
    <p>{start} → {end} · Guests: {guests}</p><p>{summary}</p>
    <p>No reservation or payment was made.</p>
    <button className="btn-punch" onClick={onClose}>Done</button>
  </section>;
  return <form onSubmit={e=>{e.preventDefault();if(nights>0)setConfirmed(true)}}>
    <div className="dates">
      <label>Check-in<input required type="date" min={localDate(0)} value={start} onChange={e=>setStart(e.target.value)}/></label>
      <label>Check-out<input required type="date" min={start||localDate(0)} value={end} onChange={e=>setEnd(e.target.value)}/></label>
      <label>Guests<select value={guests} onChange={e=>setGuests(e.target.value)}>{[1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>
    </div>
    <div className="modal-footer"><div><strong aria-live="polite">{summary}</strong>
    <p className="modal-note">One room · Demo only. No charge or real reservation.</p></div>
    <button className="btn-punch" disabled={!(nights>0)}>Reserve this stay</button></div>
  </form>;
}
