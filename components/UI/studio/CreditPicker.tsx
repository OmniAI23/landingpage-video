import React, { useState, useEffect } from 'react';
import { X, Zap, CreditCard, Globe, Loader2, ArrowRight, Minus, Plus, ChevronDown } from 'lucide-react';
import { getConfig } from '../../../src/config';

interface CreditPickerProps {
    userId: string;
    onClose: () => void;
}

const CURRENCIES = [
    { code: 'USD', name: 'US Dollar' },
    { code: 'NGN', name: 'Nigerian Naira' },
    { code: 'KES', name: 'Kenyan Shilling' },
    { code: 'GHS', name: 'Ghanaian Cedi' },
    { code: 'ZAR', name: 'South African Rand' },
    { code: 'EUR', name: 'Euro' },
    { code: 'GBP', name: 'British Pound' },
    { code: 'RWF', name: 'Rwandan Franc' },
    { code: 'UGX', name: 'Ugandan Shilling' },
    { code: 'TZS', name: 'Tanzanian Shilling' },
    { code: 'CAD', name: 'Canadian Dollar' },
    { code: 'AUD', name: 'Australian Dollar' },
];

export const CreditPicker: React.FC<CreditPickerProps> = ({ userId, onClose }) => {
    const [credits, setCredits] = useState(10);
    const [currency, setCurrency] = useState(''); 
    const [loadingRates, setLoadingRates] = useState(true);
    const [initiating, setInitiating] = useState(false);
    const [rates, setRates] = useState<Record<string, number>>({});
    const { apiUrl } = getConfig();

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const res = await fetch(`https://api.exchangerate-api.com/v4/latest/USD`);
                if (res.ok) {
                    const data = await res.json();
                    setRates(data.rates);
                }
            } catch (e) {
                console.error("Failed to fetch rates", e);
            } finally {
                setLoadingRates(false);
            }
        };
        fetchRates();
    }, []);

    const handlePurchase = async () => {
        if (!userId || credits < 5 || !currency) return;
        setInitiating(true);
        try {
            const res = await fetch(`${apiUrl}/api/payments/initiate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userId, 
                    credits, 
                    currency, 
                    origin: window.location.origin 
                })
            });
            const data = await res.json();
            if (data.link) {
                window.location.href = data.link;
            } else {
                alert(data.error || "Failed to initiate payment");
            }
        } catch (e) {
            alert("Connection error. Please try again.");
        } finally {
            setInitiating(false);
        }
    };

    const calculateLocalPrice = () => {
        if (!currency) return null;
        const usdPrice = credits; 
        const rate = rates[currency] || 1;
        const total = usdPrice * rate;
        return total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <div className="flex flex-col animate-in fade-in zoom-in-95 duration-300 w-full">
            {/* Header */}
            <div className="flex flex-col items-center border-b border-[#27272a] pb-4 mb-5 text-center">
                <h3 className="text-xl font-black text-white flex items-center gap-3">
                    <Zap className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                    Production Credits
                </h3>
            </div>

            {/* Main Content Area */}
            <div className="space-y-4">
                {/* Credit Input */}
                <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 flex items-center justify-between">
                    <span className="text-base font-bold text-gray-400 uppercase tracking-tighter">Credits</span>
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setCredits(Math.max(5, credits - 5))}
                            className="p-2 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-indigo-500 text-gray-400 hover:text-white transition-all active:scale-90"
                        >
                            <Minus className="w-5 h-5" />
                        </button>
                        <input 
                            type="number" 
                            value={credits}
                            onChange={(e) => setCredits(Math.max(0, parseInt(e.target.value) || 0))}
                            className="bg-transparent text-4xl font-black text-white text-center w-20 outline-none"
                        />
                        <button 
                            onClick={() => setCredits(credits + 5)}
                            className="p-2 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-indigo-500 text-gray-400 hover:text-white transition-all active:scale-90"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Currency Selection */}
                <div className="relative group">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
                    <select 
                        value={currency} 
                        onChange={(e) => setCurrency(e.target.value)}
                        className={`w-full bg-[#09090b] border border-[#27272a] rounded-xl pl-12 pr-12 py-4 text-base font-bold appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${!currency ? 'text-gray-500' : 'text-white'}`}
                    >
                        <option value="" disabled>Select Currency</option>
                        {CURRENCIES.map(c => (
                            <option key={c.code} value={c.code} className="bg-[#18181b] text-white">
                                {c.name} ({c.code})
                            </option>
                        ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 group-hover:text-gray-300 transition-colors">
                        <ChevronDown className="w-5 h-5" />
                    </div>
                </div>

                {/* Summary Box */}
                <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-xl p-5">
                    <div className="flex justify-between items-center mb-4 min-h-[40px]">
                        <span className="text-base font-bold text-gray-300 uppercase tracking-tighter">Total</span>
                        <div className="flex items-baseline gap-2">
                            {currency ? (
                                <>
                                    <span className="text-3xl font-black text-white">{calculateLocalPrice()}</span>
                                    <span className="text-sm font-bold text-indigo-400">{currency}</span>
                                </>
                            ) : (
                                <span className="text-xs text-gray-500 italic">Select currency to see price</span>
                            )}
                        </div>
                    </div>

                    <button 
                        disabled={credits < 5 || initiating || loadingRates || !currency}
                        onClick={handlePurchase}
                        className={`w-full py-4 rounded-xl font-black text-base flex items-center justify-center transition-all gap-3 shadow-xl ${
                            credits < 5 || initiating || loadingRates || !currency
                            ? 'bg-[#27272a] text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/30 active:scale-[0.98]'
                        }`}
                    >
                        {initiating ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <CreditCard className="w-6 h-6" />
                                Pay Now
                                <ArrowRight className="w-6 h-6" />
                            </>
                        )}
                    </button>
                </div>
                
                <p className="text-center text-[11px] text-gray-600 font-bold uppercase tracking-widest mt-2">
                    Secured by Flutterwave
                </p>
            </div>
        </div>
    );
};
