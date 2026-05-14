// ============================================
// COSMOSFERA PRO - BACKEND PROXY
// ============================================
// Deploy gratuito su Vercel o Netlify Functions
// Questo file protegge la tua chiave API
// ============================================

// ⚠️ IMPORTANTE: Registrati su https://aztro.readthedocs.io 
// (è gratuito, non serve chiave API, ma devi fare richieste POST)
// In alternativa, usa un'altra API astrologica con chiave

export default async function handler(req, res) {
    // CORS headers - permette chiamate dal tuo frontend
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Gestisci preflight CORS
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // Ottieni parametri dalla query string
    const { sign, day } = req.query;

    if (!sign || !day) {
        return res.status(400).json({ 
            error: 'Parametri mancanti. Usa: ?sign=aries&day=today' 
        });
    }

    try {
        // ============================================
        // OPZIONE 1: Aztro API (gratuita, no chiave)
        // ============================================
        const response = await fetch(
            `https://aztro.sameerkumar.website/?sign=${sign}&day=${day}`,
            { method: 'POST' }
        );

        if (!response.ok) {
            throw new Error(`Aztro API error: ${response.status}`);
        }

        const data = await response.json();
        
        // Arricchisci i dati con informazioni extra
        const enrichedData = {
            ...data,
            source: 'Aztro Astrology API',
            fetched_at: new Date().toISOString(),
            sign_italian: translateSign(sign),
        };

        return res.status(200).json(enrichedData);

    } catch (error) {
        console.error('Errore API:', error);
        
        // Fallback: restituisci dati generici in caso di errore
        return res.status(200).json({
            description: getFallbackHoroscope(sign),
            current_date: new Date().toLocaleDateString('it-IT', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
            }),
            lucky_number: Math.floor(Math.random() * 90) + 1,
            color: ['Rosso', 'Blu', 'Verde', 'Viola', 'Oro'][Math.floor(Math.random() * 5)],
            mood: ['Energico', 'Riflessivo', 'Gioioso', 'Determinato'][Math.floor(Math.random() * 4)],
            source: 'Fallback (API temporarily unavailable)',
            is_fallback: true
        });
    }
}

// Traduci nome segno in italiano
function translateSign(sign) {
    const translations = {
        'aries': 'Ariete', 'taurus': 'Toro', 'gemini': 'Gemelli',
        'cancer': 'Cancro', 'leo': 'Leone', 'virgo': 'Vergine',
        'libra': 'Bilancia', 'scorpio': 'Scorpione', 'sagittarius': 'Sagittario',
        'capricorn': 'Capricorno', 'aquarius': 'Acquario', 'pisces': 'Pesci'
    };
    return translations[sign] || sign;
}

// Oroscopi di fallback in italiano
function getFallbackHoroscope(sign) {
    const horoscopes = {
        'aries': 'Oggi Marte ti dona energia travolgente. Prendi iniziative audaci.',
        'taurus': 'Venere ti avvolge di armonia. Goditi le piccole gioie quotidiane.',
        'gemini': 'Mercurio stimola la tua comunicazione. Fai nuovi incontri stimolanti.',
        'cancer': 'La Luna amplifica il tuo intuito. Ascolta la voce del cuore.',
        'leo': 'Il Sole splende su di te. Il tuo carisma è magnetico oggi.',
        'virgo': 'Mercurio affina la tua analisi. Risolvi problemi con precisione.',
        'libra': 'Venere porta equilibrio. Cerca compromessi armoniosi.',
        'scorpio': 'Plutone intensifica le emozioni. Segui il tuo istinto profondo.',
        'sagittarius': 'Giove porta fortuna. Nuove opportunità all\'orizzonte.',
        'capricorn': 'Saturno premia la disciplina. Raccogli i frutti del lavoro.',
        'aquarius': 'Urano stimola innovazione. Pensa fuori dagli schemi.',
        'pisces': 'Nettuno amplifica i sogni. Lascia fluire la creatività.'
    };
    return horoscopes[sign] || 'Oroscopo non disponibile per oggi. Riprova più tardi.';
}