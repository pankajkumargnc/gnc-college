import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Hook to fetch decoupled "published" documents from Firestore
 * Instead of hitting Google Drive directly from the frontend,
 * the frontend listens to the Firestore collection where the Admin publishes files.
 */
export function usePublishedDocs(collectionName) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!collectionName) {
      setLoading(false);
      return;
    }

    // Usually the Admin panel saves a 'timestamp' or 'createdAt' field when publishing
    const q = query(
      collection(db, collectionName),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Normalize date to match what the UI expects
        rawDate: doc.data().timestamp || doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
      }));
      setDocs(data);
      setLoading(false);
    }, (err) => {
      console.error(`Error fetching from ${collectionName}:`, err);
      // Fallback query without orderBy in case index is missing
      const fallbackQ = query(collection(db, collectionName));
      onSnapshot(fallbackQ, (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          rawDate: doc.data().timestamp || doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
        }));
        setDocs(data);
        setLoading(false);
      });
    });

    return () => unsubscribe();
  }, [collectionName]);

  return { docs, loading };
}
