import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
   const [history, setHistory] = useState(() => {
      const saved = localStorage.getItem('historial_divisas');
      return saved ? JSON.parse(saved) : [];
   });

   const [amount, setAmount] = useState(1);
   const [fromCurrency, setFromCurrency] = useState('USD');
   const [toCurrency, setToCurrency] = useState('PEN');
   const [result, setResult] = useState(0);
   const [darkMode, setDarkMode] = useState(false);

   const currencies = [
      'USD',
      'PEN',
      'ARS',
      'BRL',
      'EUR',
      'MXN',
      'COP',
      'CLP',
      'GBP',
      'JPY',
      'CAD',
      'AUD',
      'CNY',
      'CHF',
      'BOB',
   ];

   const flagMap = {
      USD: 'us',
      PEN: 'pe',
      ARS: 'ar',
      BRL: 'br',
      EUR: 'eu',
      MXN: 'mx',
      COP: 'co',
      CLP: 'cl',
      GBP: 'gb',
      JPY: 'jp',
      CAD: 'ca',
      AUD: 'au',
      CNY: 'cn',
      CHF: 'ch',
      BOB: 'bo',
   };

   const getFlagUrl = (currency) => {
      const code = flagMap[currency] || currency.substring(0, 2).toLowerCase();
      return `https://flagcdn.com/w40/${code}.png`;
   };

   const swapCurrencies = () => {
      setFromCurrency(toCurrency);
      setToCurrency(fromCurrency);
      setResult(0);
   };

   useEffect(() => {
      localStorage.setItem('historial_divisas', JSON.stringify(history));
   }, [history]);

   const handleConvert = async () => {
      // VALIDACIÓN: Misma moneda
      if (fromCurrency === toCurrency) {
         alert('Elija una moneda diferente');
         return;
      }

      const API_KEY = import.meta.env.VITE_EXCHANGE_KEY || '51b79aa44defc7ca798581b9';
      try {
         const url = `https://v6.exchangerate-api.com/v6/${API_KEY}/pair/${fromCurrency}/${toCurrency}/${amount}`;
         const response = await axios.get(url);
         const conversion = response.data.conversion_result;
         setResult(conversion);

         const now = new Date();
         const entry = {
            id: Date.now(),
            text: `${amount} ${fromCurrency} = ${conversion.toFixed(2)} ${toCurrency}`,
            date: `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
         };
         setHistory((prev) => [entry, ...prev].slice(0, 5));
      } catch (error) {
         alert('Error en la conexión.');
      }
   };

   return (
      <div className={`app-wrapper ${darkMode ? 'dark' : ''}`}>
         <main className="app-container">
            <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
               {darkMode ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}
            </button>

            <h1 className="main-title">Conversor Pro</h1>

            <div className="card">
               <label className="input-label">Cantidad:</label>
               <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />

               <div className="conversion-row">
                  <div className="select-box">
                     <img src={getFlagUrl(fromCurrency)} alt="" width="25" />
                     <select value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)}>
                        {currencies.map((c) => (
                           <option key={c} value={c}>
                              {c}
                           </option>
                        ))}
                     </select>
                  </div>

                  <div className="actions-column">
                     <span className="arrow">➜</span>
                     <button className="swap-btn" onClick={swapCurrencies} title="Invertir divisas">
                        ⇄
                     </button>
                  </div>

                  <div className="select-box">
                     <img src={getFlagUrl(toCurrency)} alt="" width="25" />
                     <select value={toCurrency} onChange={(e) => setToCurrency(e.target.value)}>
                        {currencies.map((c) => (
                           <option key={c} value={c}>
                              {c}
                           </option>
                        ))}
                     </select>
                  </div>
               </div>

               <div className="center-group">
                  <button className="convert-btn" onClick={handleConvert}>
                     Convertir
                  </button>
               </div>

               {result > 0 && (
                  <div className="center-group">
                     <div className="result-area">
                        <h2 className="result-text">
                           {result.toFixed(2)} <span>{toCurrency}</span>
                        </h2>
                     </div>
                  </div>
               )}
            </div>

            <div className="history-section">
               <h3>Historial Reciente</h3>
               <ul>
                  {history.map((item) => (
                     <li key={item.id}>
                        <span className="history-text">{item.text}</span>
                        <small className="history-date">{item.date}</small>
                     </li>
                  ))}
               </ul>
               {history.length > 0 && (
                  <div className="right-group">
                     <button className="clear-btn" onClick={() => setHistory([])}>
                        Limpiar Historial
                     </button>
                  </div>
               )}
            </div>
         </main>
      </div>
   );
}

export default App;
