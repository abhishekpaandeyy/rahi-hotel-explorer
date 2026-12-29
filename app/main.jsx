import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import Booking from './Booking';
import {sampleHotels} from './sample';
const { useState, useEffect, useCallback } = React;

const BASE_URL = 'https://demohotelsapi.pythonanywhere.com/hotels/';
const CITIES = ['Ahmedabad','Bengaluru','Chennai','Delhi','Goa','Gurgaon','Hyderabad','Jaipur','Kolkata','Mumbai','Noida','Pune'];
const SORT_OPTIONS = [
  { value: '', label: 'Recommended' },
  { value: '-rating', label: 'Rating: high to low' },
  { value: 'rating', label: 'Rating: low to high' },
  { value: 'price', label: 'Price: low to high' },
  { value: '-price', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
];
const PAGE_SIZE = 12;
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

async function fetchHotels(params) {
  const {data} = await axios.get(BASE_URL,{params,timeout:4500});
  if(!Array.isArray(data.data)) throw Error('Unexpected hotel response');
  return {hotels:data.data,count:Number(data.count ?? data.data.length)};
}

function useHotels() {
  const DEFAULTS = { search: '', location: '', minPrice: '', maxPrice: '', minRating: '', orderBy: '' };
  const [filters, setFiltersState] = useState(DEFAULTS);
  const [page, setPage] = useState(0);
  const [hotels, setHotels] = useState([]);
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const latest = React.useRef(0);
  const load = useCallback(async (f, p) => {
    const request = ++latest.current;
    setStatus('loading'); setErrorMessage('');
    const params = {
        search: f.search || undefined,
        location: f.location || undefined,
        min_price: f.minPrice || undefined,
        max_price: f.maxPrice || undefined,
        min_rating: f.minRating || undefined,
        order_by: f.orderBy || undefined,
        limit: PAGE_SIZE,
        skip: p * PAGE_SIZE,
    };
    try {
      const {hotels:data,count:total}=await fetchHotels(params);
      if(request!==latest.current)return;
      setHotels(data); setCount(total); setStatus('ready');
    } catch (err) {
      if(request!==latest.current)return;
      const fallback=sampleHotels(params,CITIES);
      setHotels(fallback.hotels);setCount(fallback.count);
      setErrorMessage('API unavailable. Showing fictional sample stays.');setStatus('ready');
    }
  }, []);

  useEffect(() => { load(filters, page); }, [filters, page, load]);

  const setFilters = (updates) => { setPage(0); setFiltersState((prev) => ({ ...prev, ...updates })); };
  const resetFilters = () => { setPage(0); setFiltersState(DEFAULTS); };
  const retry = () => load(filters, page);

  return { hotels, count, status, errorMessage, filters, setFilters, resetFilters, page, setPage, retry };
}

function Header() {
  return (
    <header className="rahi-header">
      <div className="container rahi-header__inner">
        <div className="rahi-logo">
          <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="12" fill="#F2A93B" />
            <path d="M32 16 L38 30 L32 48 L26 30 Z" fill="#14192B" />
          </svg>
          Rahi
          <span className="rahi-logo__tag">Hotel explorer</span>
        </div>
        <div className="rahi-header__meta">Hotel Search API</div>
      </div>
    </header>
  );
}

function Hero({ filters, onSearch, onCityToggle, resultCount, status }) {
  const [term, setTerm] = useState(filters.search);
  const submit = (e) => { e.preventDefault(); onSearch(term); };
  return (
    <section className="hero">
      <div className="container">
        <div className="boarding-pass">
          <div className="boarding-pass__main">
            <p className="boarding-pass__eyebrow">Boarding pass · one way to anywhere</p>
            <h1 className="boarding-pass__title">Find your next stay, city by city.</h1>
            <p className="boarding-pass__subtitle">
              Rahi searches live listings across India — compare price, rating and location, then pick a card to see the full itinerary.
            </p>
            <form className="search-row" onSubmit={submit}>
              <input type="text" placeholder="Search by hotel name or city, e.g. Jaipur" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search hotels" />
              <button className="btn-punch" type="submit">Search</button>
            </form>
            <div className="city-chips">
              {CITIES.map((city) => (
                <button key={city} type="button" className={`city-chip${filters.location === city ? ' is-active' : ''}`} onClick={() => onCityToggle(city)}>
                  {city}
                </button>
              ))}
            </div>
          </div>
          <div className="boarding-pass__stub">
            <div className="stub-row">
              <p className="stub-row__label">Route</p>
              <p className="stub-row__value">IN → ANY</p>
            </div>
            <div className="stub-row">
              <p className="stub-row__label">Matches</p>
              <p className="stub-row__value">{status === 'loading' ? '…' : resultCount}</p>
            </div>
            <div className="stub-barcode" aria-hidden="true">
              {Array.from({ length: 22 }).map((_, i) => <span key={i} style={{ height: `${8 + ((i * 7) % 26)}px` }} />)}
            </div>
          </div>
        </div>
      </div>
      <div className="hero-perforation" aria-hidden="true" />
    </section>
  );
}

function FilterBar({ filters, onChange, onReset, count, status }) {
  return (
    <div className="filter-bar">
      <div className="container filter-bar__row">
        <div className="filter-field filter-field--price">
          <label htmlFor="min_price">Price range (INR)</label>
          <input id="min_price" type="number" min="0" placeholder="Min" value={filters.minPrice} onChange={(e) => onChange({ minPrice: e.target.value })} />
          <span aria-hidden="true">–</span>
          <input type="number" min="0" placeholder="Max" value={filters.maxPrice} onChange={(e) => onChange({ maxPrice: e.target.value })} />
        </div>
        <div className="filter-field">
          <label htmlFor="min_rating">Minimum rating</label>
          <select id="min_rating" value={filters.minRating} onChange={(e) => onChange({ minRating: e.target.value })}>
            <option value="">Any rating</option>
            <option value="4.5">4.5 and up</option>
            <option value="4">4.0 and up</option>
            <option value="3">3.0 and up</option>
            <option value="2">2.0 and up</option>
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="order_by">Sort by</label>
          <select id="order_by" value={filters.orderBy} onChange={(e) => onChange({ orderBy: e.target.value })}>
            {SORT_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <button type="button" className="filter-reset" onClick={onReset}>Reset filters</button>
        <span className="filter-count">{status === 'ready' ? `${count} ${count === 1 ? 'stay' : 'stays'} found` : '\u00A0'}</span>
      </div>
    </div>
  );
}

function RatingStamp({ rating }) {
  const value = Number(rating);
  const tier = value >= 4 ? 'high' : value >= 3 ? 'mid' : 'low';
  return (
    <div className={`stamp stamp--${tier}`} aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      <span>{value.toFixed(1)}</span>
      <span>rated</span>
    </div>
  );
}

function HotelCard({ hotel, onOpen }) {
  return (
    <article className="tag-card" onClick={() => onOpen(hotel)} role="button" tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen(hotel)}>
      <span className="tag-card__hole" aria-hidden="true" />
      <RatingStamp rating={hotel.rating} />
      <div className="tag-card__media">
        <img src={hotel.thumbnail} alt={hotel.name} loading="lazy" />
        <span className="tag-card__price">{currency.format(Number(hotel.price))}<small> / night</small></span>
      </div>
      <div className="tag-card__perforation" aria-hidden="true" />
      <div className="tag-card__body">
        <p className="tag-card__location">{hotel.location}</p>
        <h3 className="tag-card__name">{hotel.name}</h3>
        <p className="tag-card__desc">{hotel.description}</p>
      </div>
    </article>
  );
}

function LoadingGrid() {
  return (
    <div className="skeleton-grid" aria-busy="true" aria-label="Loading hotels">
      {Array.from({ length: 6 }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="skeleton-card__media" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-line--short" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="state-block">
      <div style={{ fontSize: 34 }} aria-hidden="true">✈</div>
      <h2 className="state-block__title">No stays match this itinerary</h2>
      <p className="state-block__body">Try widening the price range, clearing the rating filter, or searching a different city.</p>
      <button type="button" className="btn-punch" style={{ marginTop: 18 }} onClick={onReset}>Reset filters</button>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="state-block">
      <h2 className="state-block__title">The API didn't check in</h2>
      <p className="state-block__body">{message}</p>
      <button type="button" className="btn-punch" style={{ marginTop: 18 }} onClick={onRetry}>Try again</button>
    </div>
  );
}

function Pagination({ page, count, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const current = page + 1;
  return (
    <div className="pagination">
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page === 0}>← Previous</button>
      <span>Page {current} of {totalPages}</span>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={current >= totalPages}>Next →</button>
    </div>
  );
}

function HotelModal({ hotel, onClose }) {
  const photos = hotel.photos && hotel.photos.length ? hotel.photos : [hotel.thumbnail];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [hotel, onClose]);

  const next = () => setIndex((i) => (i + 1) % photos.length);
  const prev = () => setIndex((i) => (i - 1 + photos.length) % photos.length);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <div className="modal-gallery">
          <img src={photos[index]} alt={`${hotel.name} photo ${index + 1}`} />
          {photos.length > 1 && (
            <>
              <button className="modal-gallery__nav modal-gallery__nav--prev" onClick={prev} aria-label="Previous photo">←</button>
              <button className="modal-gallery__nav modal-gallery__nav--next" onClick={next} aria-label="Next photo">→</button>
              <div className="modal-gallery__dots">
                {photos.map((_, i) => <span key={i} className={i === index ? 'is-active' : ''} />)}
              </div>
            </>
          )}
        </div>
        <div className="modal-body">
          <div className="modal-body__top">
            <div>
              <p className="modal-body__location">{hotel.location}</p>
              <h2 className="modal-body__name">{hotel.name}</h2>
            </div>
            <div className="modal-body__price">
              <strong>{currency.format(Number(hotel.price))}</strong>
              <small>per night · {Number(hotel.rating).toFixed(1)} rated</small>
            </div>
          </div>
          <p className="modal-body__desc">{hotel.description}</p>
          <div className="modal-perforation" aria-hidden="true" />
          <Booking hotel={hotel} onClose={onClose}/>

        </div>
      </div>
    </div>
  );
}

function App() {
  const { hotels, count, status, errorMessage, filters, setFilters, resetFilters, page, setPage, retry } = useHotels();
  const [activeHotel, setActiveHotel] = useState(null);

  const handleCityToggle = (city) => setFilters({ location: filters.location === city ? '' : city });

  return (
    <div className="rahi-app">
      <Header />
      <Hero filters={filters} onSearch={(term) => setFilters({ search: term })} onCityToggle={handleCityToggle} resultCount={count} status={status} />
      {errorMessage && <p role="status" className="sample">{errorMessage} <button onClick={retry}>Retry live API</button></p>}
      <FilterBar filters={filters} onChange={setFilters} onReset={resetFilters} count={count} status={status} />
      <main className="results">
        <div className="container">
          {status === 'loading' && <LoadingGrid />}
          {status === 'error' && <ErrorState message={errorMessage} onRetry={retry} />}
          {status === 'ready' && hotels.length === 0 && <EmptyState onReset={resetFilters} />}
          {status === 'ready' && hotels.length > 0 && (
            <>
              <div className="results-grid">
                {hotels.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} onOpen={setActiveHotel} />)}
              </div>
              <Pagination page={page} count={count} onPageChange={setPage} />
            </>
          )}
        </div>
      </main>
      <footer className="rahi-footer">
        <div className="container rahi-footer__inner">
          <span>Rahi · a demo hotel explorer</span>
          <span>Data from the <a href="https://demohotelsapi.pythonanywhere.com/" target="_blank" rel="noreferrer">Hotel Search API</a></span>
        </div>
      </footer>
      {activeHotel && <HotelModal hotel={activeHotel} onClose={() => setActiveHotel(null)} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
