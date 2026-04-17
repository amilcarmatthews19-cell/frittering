// Firebase Setup and Initialization
// This file handles all Firebase real-time sync operations

let db = null;
let firebaseApp = null;

export async function initializeFirebase(config) {
  try {
    // Dynamic import of Firebase SDK
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
    const { getFirestore, collection, addDoc, getDocs, updateDoc, deleteDoc, query, where, orderBy, onSnapshot } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    
    // Initialize Firebase
    firebaseApp = initializeApp(config);
    db = getFirestore(firebaseApp);
    
    console.log('Firebase initialized successfully');
    return db;
  } catch (error) {
    console.error('Firebase initialization error:', error);
    console.log('Using local storage fallback');
    return null;
  }
}

// Shared Features Functions

export async function saveMessage(app, message) {
  try {
    if (db) {
      // Firebase
      await addDoc(collection(db, 'messages'), {
        from: app,
        text: message.text,
        timestamp: new Date().toISOString(),
        image: message.image || null
      });
    } else {
      // Fallback to localStorage
      const messages = JSON.parse(localStorage.getItem(`${app}-messages`) || '[]');
      messages.push({
        id: Date.now(),
        from: app,
        ...message,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem(`${app}-messages`, JSON.stringify(messages));
    }
  } catch (error) {
    console.error('Error saving message:', error);
  }
}

export async function getSharedMessages(partner) {
  try {
    if (db) {
      // Firebase
      const q = query(collection(db, 'messages'), where('from', '==', partner), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
      // Fallback to localStorage
      return JSON.parse(localStorage.getItem(`${partner}-messages`) || '[]');
    }
  } catch (error) {
    console.error('Error getting messages:', error);
    return [];
  }
}

export async function saveHappinessList(app, list) {
  try {
    if (db) {
      await addDoc(collection(db, 'happiness-lists'), {
        owner: app,
        list: list,
        timestamp: new Date().toISOString()
      });
    } else {
      localStorage.setItem(`${app}-happiness-list`, list);
    }
  } catch (error) {
    console.error('Error saving happiness list:', error);
  }
}

export async function getHappinessList(app) {
  try {
    if (db) {
      const q = query(collection(db, 'happiness-lists'), where('owner', '==', app), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs[0]?.data().list || '';
    } else {
      return localStorage.getItem(`${app}-happiness-list`) || '';
    }
  } catch (error) {
    console.error('Error getting happiness list:', error);
    return '';
  }
}

export async function ringBell(app) {
  try {
    if (db) {
      await addDoc(collection(db, 'bells'), {
        from: app,
        timestamp: new Date().toISOString(),
        acknowledged: false
      });
    } else {
      console.log(`${app} rang the bell at ${new Date().toISOString()}`);
    }
  } catch (error) {
    console.error('Error ringing bell:', error);
  }
}

export async function watchBells(app, callback) {
  try {
    if (db) {
      const q = query(collection(db, 'bells'), where('acknowledged', '==', false));
      onSnapshot(q, (snapshot) => {
        const bells = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(bells);
      });
    }
  } catch (error) {
    console.error('Error watching bells:', error);
  }
}

export async function proposeDateNight(app, proposal) {
  try {
    if (db) {
      const docRef = await addDoc(collection(db, 'dates'), {
        from: app,
        to: app === 'dad' ? 'mom' : 'dad',
        idea: proposal.idea,
        venue: proposal.venue,
        attire: proposal.attire,
        dateTime: proposal.dateTime,
        description: proposal.description,
        status: 'proposed',
        responses: [],
        timestamp: new Date().toISOString(),
        createdAt: new Date()
      });
      return docRef.id;
    } else {
      const dates = JSON.parse(localStorage.getItem('dates-proposals') || '[]');
      const newProposal = {
        id: Date.now(),
        from: app,
        to: app === 'dad' ? 'mom' : 'dad',
        ...proposal,
        status: 'proposed',
        responses: [],
        timestamp: new Date().toISOString()
      };
      dates.push(newProposal);
      localStorage.setItem('dates-proposals', JSON.stringify(dates));
      return newProposal.id;
    }
  } catch (error) {
    console.error('Error proposing date:', error);
    return null;
  }
}

export async function respondToDateProposal(proposalId, response, responder) {
  try {
    if (db) {
      const dateRef = collection(db, 'dates');
      const q = query(dateRef, where('__name__', '==', proposalId));
      const snapshot = await getDocs(q);
      
      if (snapshot.docs.length > 0) {
        const docRef = snapshot.docs[0].ref;
        const doc = snapshot.docs[0].data();
        const responses = doc.responses || [];
        responses.push({
          from: responder,
          action: response.action, // 'accept', 'postpone', 'counter'
          counterProposal: response.counterProposal || null,
          timestamp: new Date().toISOString()
        });
        
        await updateDoc(docRef, {
          responses: responses,
          status: response.action === 'accept' ? 'confirmed' : 'pending'
        });
      }
    } else {
      const dates = JSON.parse(localStorage.getItem('dates-proposals') || '[]');
      const proposal = dates.find(d => d.id == proposalId);
      if (proposal) {
        proposal.responses.push({
          from: responder,
          action: response.action,
          counterProposal: response.counterProposal || null,
          timestamp: new Date().toISOString()
        });
        proposal.status = response.action === 'accept' ? 'confirmed' : 'pending';
        localStorage.setItem('dates-proposals', JSON.stringify(dates));
      }
    }
  } catch (error) {
    console.error('Error responding to date proposal:', error);
  }
}

export async function watchDateProposals(user, callback) {
  try {
    if (db) {
      const q = query(collection(db, 'dates'), where('to', '==', user), orderBy('timestamp', 'desc'));
      onSnapshot(q, (snapshot) => {
        const dates = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(dates);
      });
    } else {
      // Fallback: watch localStorage
      const dates = JSON.parse(localStorage.getItem('dates-proposals') || '[]');
      callback(dates.filter(d => d.to === user));
    }
  } catch (error) {
    console.error('Error watching dates:', error);
  }
}

export async function getDateProposals(user) {
  try {
    if (db) {
      const q = query(collection(db, 'dates'), where('to', '==', user), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
      const dates = JSON.parse(localStorage.getItem('dates-proposals') || '[]');
      return dates.filter(d => d.to === user);
    }
  } catch (error) {
    console.error('Error getting date proposals:', error);
    return [];
  }
}

export function getSharedFeatures() {
  return {
    saveMessage,
    getSharedMessages,
    saveHappinessList,
    getHappinessList,
    ringBell,
    watchBells,
    proposeDateNight,
    watchDateProposals
  };
}
