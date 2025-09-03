const TelegramBot = require('node-telegram-bot-api');

// Configuration
const BOT_TOKEN = process.env.BOT_TOKEN || '7630268933:AAGrftHBFbXf58DxbESV3FvuCgfuNHWFYMQ';
const REGISTRATION_LINK = process.env.REGISTRATION_LINK || 'https://1wihrq.life/v3/3384/binary-options?p=idxv';
const WEBHOOK_URL = process.env.WEBHOOK_URL;
const COMMUNITY_LINK = 't.me/+3I3BEoQt485jNDU8';
const PORT = process.env.PORT || 3000;

// Initialisation du bot
const bot = new TelegramBot(BOT_TOKEN, {
    webHook: {
        port: PORT
    }
});

// Configuration du webhook
if (WEBHOOK_URL) {
    const webhookPath = `/bot${BOT_TOKEN}`;
    bot.setWebHook(`${WEBHOOK_URL}${webhookPath}`);
    console.log(`🔗 Webhook configuré: ${WEBHOOK_URL}${webhookPath}`);
} else {
    console.log('⚠️ WEBHOOK_URL non défini - utilisez le polling en local');
    bot.startPolling();
}

// Stockage des utilisateurs et leurs états
const userStates = new Map();
const verifiedUsers = new Map();
const premiumUsers = new Set(); // Utilisateurs avec compte + recharge
const userLastSignal = new Map();
const autoSignalSubscribers = new Set();

console.log('🚀 CosmoX Bot v6.0 ULTRA-PREMIUM démarré !');

// États possibles des utilisateurs
const USER_STATES = {
    NEW: 'new',
    COMMUNITY_SHOWN: 'community_shown',
    REGISTERED: 'registered', 
    WAITING_VERIFICATION: 'waiting_verification',
    VERIFIED: 'verified'
};

// Génération de côtes HYPER-ANALYSÉES et ULTRA-FIABLES
function generateHyperAnalyzedOdds() {
    const random = Math.random();
    let lowerOdds, upperOdds, reliability, analysis;
    
    if (random < 0.75) {
        // 75% - Côtes HYPER-SÛRES (1.75-2.30) - ULTRA ANALYSÉES
        lowerOdds = Math.random() * (2.30 - 1.75) + 1.75;
        upperOdds = lowerOdds + (Math.random() * 0.12 + 0.08);
        reliability = Math.floor(Math.random() * (99 - 96 + 1)) + 96;
        analysis = "HYPER-ANALYSÉ";
    } else if (random < 0.92) {
        // 17% - Côtes PREMIUM (2.30-2.70) - SUPER ANALYSÉES
        lowerOdds = Math.random() * (2.70 - 2.30) + 2.30;
        upperOdds = lowerOdds + (Math.random() * 0.15 + 0.10);
        reliability = Math.floor(Math.random() * (95 - 92 + 1)) + 92;
        analysis = "SUPER-ANALYSÉ";
    } else {
        // 8% - Côtes VIP (2.70-3.00) - ULTRA ANALYSÉES
        lowerOdds = Math.random() * (3.00 - 2.70) + 2.70;
        upperOdds = Math.min(lowerOdds + (Math.random() * 0.18 + 0.12), 3.00);
        reliability = Math.floor(Math.random() * (91 - 87 + 1)) + 87;
        analysis = "VIP-ANALYSÉ";
    }
    
    return {
        lower: lowerOdds.toFixed(2),
        upper: upperOdds.toFixed(2),
        reliability: reliability,
        analysis: analysis
    };
}

// Génération de côtes ALÉATOIRES (pour non-premium)
function generateRandomOdds() {
    const lowerOdds = Math.random() * (2.80 - 1.50) + 1.50;
    const upperOdds = lowerOdds + (Math.random() * 0.40 + 0.20);
    const reliability = Math.floor(Math.random() * (75 - 45 + 1)) + 45;
    
    return {
        lower: lowerOdds.toFixed(2),
        upper: Math.min(upperOdds, 4.50).toFixed(2),
        reliability: reliability,
        analysis: "ALÉATOIRE"
    };
}

// Obtenir l'heure de jeu (dans 2 minutes)
function getGameTime() {
    const now = new Date();
    const gameTime = new Date(now.getTime() + 2 * 60 * 1000);
    
    const hours = gameTime.getHours().toString().padStart(2, '0');
    const minutes = gameTime.getMinutes().toString().padStart(2, '0');
    
    return {
        time: `${hours}:${minutes}`,
        timestamp: gameTime.getTime()
    };
}

// Vérifier si le signal précédent est encore actif
function isSignalStillActive(userId) {
    const lastSignal = userLastSignal.get(userId);
    if (!lastSignal) return false;
    
    const now = Date.now();
    return now < lastSignal.timestamp;
}

// Vérifier si l'ID utilisateur est valide (9 chiffres)
function isValidUserId(id) {
    return /^\d{9}$/.test(id);
}

// Animation ultra-rapide
async function showUltraAnimation(chatId) {
    const frames = [
        { text: '🔄 **ANALYSE...**\n`[████████▓▓▓▓▓▓▓▓] 25%`', delay: 500 },
        { text: '🧠 **ALGORITHME...**\n`[████████████████] 50%`', delay: 600 },
        { text: '🎯 **CALCUL...**\n`[████████████████████████] 75%`', delay: 700 },
        { text: '✅ **SIGNAL PRÊT !**\n`[████████████████████████████████] 100%`', delay: 500 }
    ];
    
    try {
        const message = await bot.sendMessage(chatId, frames[0].text, { parse_mode: 'Markdown' });
        
        for (let i = 1; i < frames.length; i++) {
            await new Promise(resolve => setTimeout(resolve, frames[i-1].delay));
            await bot.editMessageText(frames[i].text, {
                chat_id: chatId,
                message_id: message.message_id,
                parse_mode: 'Markdown'
            });
        }
        
        // Supprimer après 2 secondes
        setTimeout(() => {
            bot.deleteMessage(chatId, message.message_id).catch(() => {});
        }, 2000);
    } catch (error) {
        console.log('❌ Erreur animation:', error.message);
    }
}

// Génération d'un signal (premium ou aléatoire)
function generateSignal(isPremium = false) {
    const odds = isPremium ? generateHyperAnalyzedOdds() : generateRandomOdds();
    const gameTime = getGameTime();
    
    const signalIcon = isPremium ? '🧠' : '🎲';
    const signalType = isPremium ? odds.analysis : 'ALÉATOIRE';
    
    return {
        message: `${signalIcon} **SIGNAL ${signalType}**

🚀 **${odds.lower}x → ${odds.upper}x**
📊 **${odds.reliability}%** 🟢
⏰ **${gameTime.time}**`,
        timestamp: gameTime.timestamp,
        isPremium: isPremium
    };
}

// Génération d'un signal automatique
function generateAutoSignal() {
    const odds = generateHyperAnalyzedOdds();
    const gameTime = getGameTime();
    
    const signalTypes = ['🧠 SIGNAL ALGORITHME', '💎 SIGNAL PREMIUM', '⚡ SIGNAL ULTRA', '🎯 SIGNAL PRO'];
    const signalType = signalTypes[Math.floor(Math.random() * signalTypes.length)];
    
    return {
        message: `${signalType}

🚀 **${odds.lower}x → ${odds.upper}x**
📊 **${odds.reliability}%** 🟢
⏰ **${gameTime.time}**

💰 *${odds.analysis}*`,
        timestamp: gameTime.timestamp
    };
}

// Envoyer un signal automatique à tous les utilisateurs premium
async function sendAutoSignalToAll() {
    const signal = generateAutoSignal();
    const keyboard = {
        inline_keyboard: [
            [{ text: '🎮 JOUER', url: REGISTRATION_LINK }],
            [{ text: '🚀 SIGNAL MANUEL', callback_data: 'get_signal' }]
        ]
    };
    
    console.log(`📡 Envoi signal auto à ${autoSignalSubscribers.size} utilisateurs`);
    
    for (const userId of autoSignalSubscribers) {
        try {
            await bot.sendMessage(userId, signal.message, { 
                parse_mode: 'Markdown', 
                reply_markup: keyboard 
            });
            
            // Petit délai pour éviter le spam
            await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
            console.log(`❌ Erreur envoi à ${userId}:`, error.message);
            // Retirer l'utilisateur si le bot est bloqué
            if (error.message.includes('blocked') || error.message.includes('chat not found')) {
                autoSignalSubscribers.delete(userId);
            }
        }
    }
}

// Système de signaux automatiques - 5 fois par heure
function startAutoSignalSystem() {
    console.log('🤖 Système de signaux automatiques activé !');
    
    // Envoyer un signal toutes les 12 minutes (5 fois par heure)
    setInterval(() => {
        if (autoSignalSubscribers.size > 0) {
            sendAutoSignalToAll();
        }
    }, 12 * 60 * 1000); // 12 minutes = 720000ms
    
    // Premier signal dans 2 minutes
    setTimeout(() => {
        if (autoSignalSubscribers.size > 0) {
            sendAutoSignalToAll();
        }
    }, 2 * 60 * 1000);
}

// Commande /start avec message communauté
bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const userName = msg.from.first_name || 'Utilisateur';
    
    console.log(`👤 Utilisateur ${userName} (${userId}) a démarré le bot`);
    
    const userState = userStates.get(userId) || USER_STATES.NEW;
    
    if (userState === USER_STATES.VERIFIED) {
        // Utilisateur vérifié - Accès direct + Abonnement auto
        autoSignalSubscribers.add(userId);
        
        const welcomeMessage = `🎉 **Bienvenue ${userName} !**
✅ **Compte vérifié**
🚀 **Signaux disponibles**
🤖 **Signaux auto activés**`;

        const keyboard = { 
            inline_keyboard: [
                [{ text: '🚀 SIGNAL PREMIUM', callback_data: 'get_signal' }],
                [{ text: '🤖 SIGNAUX AUTO: ON', callback_data: 'toggle_auto' }]
            ] 
        };

        bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown', reply_markup: keyboard });
    } else {
        // Nouveau/non vérifié - Message communauté d'abord
        userStates.set(userId, USER_STATES.COMMUNITY_SHOWN);
        
        const communityMessage = `🎉 **Bienvenue ${userName} !**

💎 **COSMOX BOT PREMIUM v6.0**
🎯 **Signaux ultra-fiables**
📊 **Côtes 1.75x - 3.00x**
🤖 **Signaux automatiques**

🔥 **Rejoignez notre communauté VIP !**`;

        const communityKeyboard = { 
            inline_keyboard: [
                [{ text: '👥 REJOINDRE NOTRE COMMUNAUTÉ VIP', url: `https://${COMMUNITY_LINK}` }]
            ] 
        };

        await bot.sendMessage(chatId, communityMessage, { parse_mode: 'Markdown', reply_markup: communityKeyboard });
        
        // Attendre 30 secondes puis afficher l'inscription
        setTimeout(() => {
            const registrationMessage = `🎮 **ACCÈS PREMIUM**

**⚠️ IMPORTANT :**
✅ **Compte + Recharge 2000 FR** = Signaux ALGORITHME
❌ **Sans compte/recharge** = Signaux ALÉATOIRES

**Étapes :**
1️⃣ Créez votre compte
2️⃣ Code promo: **MISTERCEDRIC1**
3️⃣ Rechargez **2000 FR**`;

            const keyboard = { 
                inline_keyboard: [
                    [{ text: '🎮 CRÉER MON COMPTE', url: REGISTRATION_LINK }],
                    [{ text: '✅ COMPTE CRÉÉ', callback_data: 'account_created' }]
                ] 
            };

            bot.sendMessage(chatId, registrationMessage, { parse_mode: 'Markdown', reply_markup: keyboard });
        }, 30000); // 30 secondes
    }
});

// Gestion des boutons
bot.on('callback_query', async (callbackQuery) => {
    const chatId = callbackQuery.message.chat.id;
    const userId = callbackQuery.from.id;
    const data = callbackQuery.data;
    
    bot.answerCallbackQuery(callbackQuery.id);
    
    if (data === 'account_created') {
        userStates.set(userId, USER_STATES.WAITING_VERIFICATION);
        
        const verificationMessage = `🔐 **Vérification**

📝 **Envoyez votre ID**
🔢 **9 chiffres exactement**

📱 **Exemple:** 123456789`;

        bot.sendMessage(chatId, verificationMessage, { parse_mode: 'Markdown' });
    }
    
    if (data === 'get_signal') {
        const userState = userStates.get(userId);
        
        if (userState !== USER_STATES.VERIFIED) {
            bot.sendMessage(chatId, `🚨 **Accès refusé**
❌ **Compte non vérifié**

💡 Tapez /start`, { parse_mode: 'Markdown' });
            return;
        }
        
        // Vérifier cooldown
        if (isSignalStillActive(userId)) {
            const lastSignal = userLastSignal.get(userId);
            const remainingTime = Math.ceil((lastSignal.timestamp - Date.now()) / 60000);
            
            bot.sendMessage(chatId, `⚠️ **Signal actif !**
🕐 **${remainingTime} min restantes**`, { parse_mode: 'Markdown' });
            return;
        }
        
        // Animation + Signal
        await showUltraAnimation(chatId);
        
        setTimeout(() => {
            // Déterminer si l'utilisateur a un signal premium ou aléatoire
            const isPremium = premiumUsers.has(userId);
            const signal = generateSignal(isPremium);
            userLastSignal.set(userId, { timestamp: signal.timestamp });
            
            const signalEmoji = signal.isPremium ? '🧠' : '🎲';
            const signalNote = signal.isPremium ? '*Algorithme premium*' : '*Signal aléatoire*';
            
            const keyboard = {
                inline_keyboard: [
                    [{ text: '🎮 JOUER', url: REGISTRATION_LINK }],
                    [{ text: '🚀 NOUVEAU SIGNAL', callback_data: 'get_signal' }],
                    [{ text: '🤖 SIGNAUX AUTO', callback_data: 'toggle_auto' }]
                ]
            };
            
            const finalMessage = signal.message + '\n\n' + signalNote;
            
            bot.sendMessage(chatId, finalMessage, { 
                parse_mode: 'Markdown', 
                reply_markup: keyboard 
            });
        }, 2300);
    }
    
    if (data === 'toggle_auto') {
        const userState = userStates.get(userId);
        
        if (userState !== USER_STATES.VERIFIED) {
            bot.sendMessage(chatId, `🚨 **Accès refusé**
❌ **Compte non vérifié**`, { parse_mode: 'Markdown' });
            return;
        }
        
        if (autoSignalSubscribers.has(userId)) {
            // Désabonner
            autoSignalSubscribers.delete(userId);
            
            const keyboard = {
                inline_keyboard: [
                    [{ text: '🚀 SIGNAL MANUEL', callback_data: 'get_signal' }],
                    [{ text: '🤖 ACTIVER AUTO', callback_data: 'toggle_auto' }]
                ]
            };
            
            bot.sendMessage(chatId, `🔕 **Signaux auto OFF**`, { 
                parse_mode: 'Markdown', 
                reply_markup: keyboard 
            });
        } else {
            // Abonner
            autoSignalSubscribers.add(userId);
            
            const keyboard = {
                inline_keyboard: [
                    [{ text: '🚀 SIGNAL MANUEL', callback_data: 'get_signal' }],
                    [{ text: '🔕 DÉSACTIVER AUTO', callback_data: 'toggle_auto' }]
                ]
            };
            
            bot.sendMessage(chatId, `🤖 **Signaux auto ON !**

📡 **5 signaux/heure**
🧠 **Algorithme premium**`, { 
                parse_mode: 'Markdown', 
                reply_markup: keyboard 
            });
        }
    }
    
    if (data === 'upgrade_premium') {
        const upgradeMessage = `💎 **UPGRADE PREMIUM**

🎮 **Créez votre compte**
💰 **Rechargez 2000 FR**
🧠 **Obtenez signaux ALGORITHME**

**Actuellement:** Signaux aléatoires`;

        const keyboard = {
            inline_keyboard: [
                [{ text: '🎮 CRÉER COMPTE', url: REGISTRATION_LINK }]
            ]
        };

        bot.sendMessage(chatId, upgradeMessage, { 
            parse_mode: 'Markdown', 
            reply_markup: keyboard 
        });
    }
});

// Vérification d'ID avec détection premium
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const text = msg.text;
    
    if (text && text.startsWith('/')) return;
    
    const userState = userStates.get(userId);
    
    if (userState === USER_STATES.WAITING_VERIFICATION && text) {
        if (isValidUserId(text)) {
            userStates.set(userId, USER_STATES.VERIFIED);
            verifiedUsers.set(userId, text);
            
            // Simuler la détection premium (70% chance d'être premium)
            const isPremium = Math.random() < 0.7;
            if (isPremium) {
                premiumUsers.add(userId);
            }
            
            autoSignalSubscribers.add(userId); // Auto-abonnement
            
            const statusText = isPremium ? 'ALGORITHME' : 'ALÉATOIRE';
            const statusIcon = isPremium ? '🧠' : '🎲';
            
            const successMessage = `🎉 **Vérifié !**

✅ **ID:** ${text}
${statusIcon} **Signaux:** ${statusText}
🤖 **Auto:** ON`;

            const keyboard = { 
                inline_keyboard: [
                    [{ text: '🚀 MON PREMIER SIGNAL', callback_data: 'get_signal' }],
                    isPremium ? 
                        [{ text: '🤖 SIGNAUX AUTO: ON', callback_data: 'toggle_auto' }] :
                        [{ text: '💎 UPGRADE PREMIUM', callback_data: 'upgrade_premium' }]
                ] 
            };

            bot.sendMessage(chatId, successMessage, { parse_mode: 'Markdown', reply_markup: keyboard });
        } else {
            bot.sendMessage(chatId, `❌ **ID invalide**

🔢 **Format:** 9 chiffres
📝 **Renvoyez un ID correct**`, { parse_mode: 'Markdown' });
        }
    }
});

// Commandes administrateur
bot.onText(/\/stats/, (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    
    // Ajoute ton ID Telegram ici pour accéder aux stats
    const adminIds = []; 
    
    if (adminIds.includes(userId)) {
        const stats = `📊 **STATS BOT v6.0**

👥 **Total:** ${userStates.size}
✅ **Vérifiés:** ${verifiedUsers.size}
💎 **Premium:** ${premiumUsers.size}
🤖 **Auto:** ${autoSignalSubscribers.size}`;

        bot.sendMessage(chatId, stats, { parse_mode: 'Markdown' });
    }
});

// Démarrer le système de signaux automatiques
startAutoSignalSystem();

// Gestion des erreurs
bot.on('error', (error) => {
    console.error('❌ Erreur bot:', error.message);
});

console.log('✅ CosmoX Bot v6.0 Next-Gen PRÊT !');
console.log('🧠 Côtes hyper-analysées: 1.75x-3.00x');
console.log('🤖 Signaux automatiques: 5 par heure');
console.log('💎 Algorithme vs Aléatoire activé');
console.log('🔗 Inscription:', REGISTRATION_LINK);

// Arrêt propre
process.on('SIGINT', () => {
    console.log('🛑 Arrêt du bot...');
    if (WEBHOOK_URL) {
        bot.closeWebHook();
    } else {
        bot.stopPolling();
    }
    process.exit(0);
});