import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import fs from 'fs';
import multer from 'multer';
import { initializeApp, getApp, getApps } from 'firebase/app';
import { initializeFirestore, collection, getDocs, doc, getDoc, setDoc, writeBatch, query, where, addDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  
  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', firebase: !!db });
  });

  // Request logger
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });

  // Initialize Firebase (Client SDK on server for cross-project compatibility)
  let db: any = null;
  let auth: any = null;

  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    let firebaseApp;
    if (getApps().length === 0) {
      firebaseApp = initializeApp(firebaseConfig);
    } else {
      firebaseApp = getApp();
    }
    db = initializeFirestore(firebaseApp, {
      experimentalForceLongPolling: true,
    }, firebaseConfig.firestoreDatabaseId);
    auth = getAuth(firebaseApp);
    console.log('Firebase Client SDK initialized on server');
  } catch (error) {
    console.warn('Firebase initialization failed:', error);
  }

  // Create Razorpay instance lazily
  const getRazorpay = () => {
    const keyId = process.env.VITE_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      console.warn('RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not set');
    }
    return new Razorpay({
      key_id: keyId || '',
      key_secret: keySecret || '',
    });
  };

  // --- API ROUTES ---
  const apiRouter = express.Router();

  // File Upload
  apiRouter.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  });

  // 1. Fetch Books
  apiRouter.get('/books', async (req, res) => {
    try {
      if (!db) throw new Error('Database not connected');
      // Fetch only approved books
      const booksSnapshot = await getDocs(collection(db, 'books'));
      let books = booksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // If we are using the status field in the books collection
      books = books.filter((b: any) => b.isPublished !== false && (b.status === 'approved' || b.status === undefined));
      res.json(books);
    } catch (error: any) {
      console.error('Error fetching books:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Admin: Seed Books
  apiRouter.post('/admin/seed', async (req, res) => {
    try {
      if (!db) throw new Error('Database not connected');
      
      const booksSeed = [
        {
          id: 'react-19',
          title: 'Mastering React 19',
          authorName: 'Alex River',
          authorId: 'admin-seed',
          description: 'A deep dive into the latest React features and optimizations for high-performance apps.',
          price: 599,
          category: 'Dev',
          coverUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=800',
          fileUrl: 'https://example.com/files/react19.pdf',
          status: 'approved',
          isPublished: true
        },
        {
          id: 'rust-systems',
          title: 'Rust System Programming',
          authorName: 'Sarah Chen',
          authorId: 'admin-seed',
          description: 'Build fast, safe, and efficient systems with the Rust programming language.',
          price: 749,
          category: 'Dev',
          coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800',
          fileUrl: 'https://example.com/files/rust.pdf',
          status: 'approved',
          isPublished: true
        },
        {
          id: 'data-viz',
          title: 'Data Visualization Mastery',
          authorName: 'Michael Blue',
          authorId: 'admin-seed',
          description: 'Learn to create stunning and informative data visualizations using D3.js and Recharts.',
          price: 499,
          category: 'Data',
          coverUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800',
          fileUrl: 'https://example.com/files/dataviz.pdf',
          status: 'approved',
          isPublished: true
        },
        {
          id: 'ui-design',
          title: 'Modern UI/UX Patterns',
          authorName: 'Emma Gold',
          authorId: 'admin-seed',
          description: 'Design intuitive and aesthetic user interfaces for web and mobile platforms.',
          price: 399,
          category: 'UI',
          coverUrl: 'https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?auto=format&fit=crop&q=80&w=800',
          fileUrl: 'https://example.com/files/uidesign.pdf',
          status: 'approved',
          isPublished: true
        }
      ];

      const batch = writeBatch(db);
      for (const book of booksSeed) {
        const ref = doc(db, 'books', book.id);
        batch.set(ref, book);
      }
      await batch.commit();

      res.json({ status: 'ok', message: 'Seeded successfully' });
    } catch (error: any) {
      console.error('Seed Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 2. Fetch Single Book
  apiRouter.get('/books/:id', async (req, res) => {
    try {
      if (!db) throw new Error('Database not connected');
      const bookDoc = await getDoc(doc(db, 'books', req.params.id));
      if (!bookDoc.exists()) return res.status(404).json({ error: 'Book not found' });
      res.json({ id: bookDoc.id, ...bookDoc.data() });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 3. Create Razorpay Order
  apiRouter.post('/payment/order', async (req, res) => {
    try {
      const { amount, currency = 'INR', receipt } = req.body;
      const razorpay = getRazorpay();
      
      const options = {
        amount: amount * 100, // Razorpay works in paise
        currency,
        receipt,
      };

      const order = await razorpay.orders.create(options);
      
      // Store pending order in DB
      if (db) {
        await setDoc(doc(db, 'orders', order.id), {
          userId: req.body.userId || 'anonymous',
          amount,
          status: 'pending',
          createdAt: new Date().toISOString(),
          items: req.body.items || []
        });
      }

      res.json(order);
    } catch (error: any) {
      console.error('Order Creation Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 4. Verify Payment
  apiRouter.post('/payment/verify', async (req, res) => {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        userId
      } = req.body;

      const keySecret = process.env.RAZORPAY_KEY_ID?.startsWith('rzp_test') ? process.env.RAZORPAY_KEY_SECRET : process.env.RAZORPAY_KEY_SECRET;
      // Note: Above logic is slightly redundant but placeholder for env specific secrets if needed
      
      if (!keySecret) throw new Error('Razorpay secret not configured');

      const text = razorpay_order_id + '|' + razorpay_payment_id;
      const generated_signature = crypto
        .createHmac('sha256', keySecret)
        .update(text)
        .digest('hex');

      if (generated_signature !== razorpay_signature) {
        return res.status(400).json({ error: 'Invalid payment signature' });
      }

      // Payment is verified
      if (db) {
        const batch = writeBatch(db);
        
        // Update Order
        const orderRef = doc(db, 'orders', razorpay_order_id);
        const orderSnap = await getDoc(orderRef);
        const orderData = orderSnap.data();
        
        batch.update(orderRef, { status: 'success', paymentId: razorpay_payment_id });

        // Add items to user library
        if (orderData && orderData.items) {
          for (const bookId of orderData.items) {
            const bookRef = doc(db, 'books', bookId);
            const bookSnap = await getDoc(bookRef);
            if (bookSnap.exists()) {
              const libraryRef = doc(db, 'users', userId, 'library', bookId);
              batch.set(libraryRef, {
                ...bookSnap.data(),
                purchasedAt: new Date().toISOString()
              });
            }
          }
        }

        // Create Payment log
        const paymentRef = doc(db, 'payments', razorpay_payment_id);
        batch.set(paymentRef, {
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          userId,
          status: 'captured',
          verifiedAt: new Date().toISOString()
        });

        await batch.commit();
      }

      res.json({ status: 'ok', message: 'Payment verified successfully' });
    } catch (error: any) {
      console.error('Verification Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 5. Become Author
  apiRouter.post('/become-author', async (req, res) => {
    try {
      const { userId, name, bio, photoURL } = req.body;
      if (!db) throw new Error('Database not connected');
      if (!userId) return res.status(400).json({ error: 'Missing userId' });

      const userRef = doc(db, 'users', userId);
      const updateData = { 
        role: 'author', 
        displayName: name, 
        photoURL: photoURL, 
        about_author: bio,
        updatedAt: new Date().toISOString()
      };
      
      await setDoc(userRef, updateData, { merge: true });

      // Also log application
      await addDoc(collection(db, 'author_applications'), {
        userId,
        name,
        bio,
        photoURL,
        appliedAt: new Date().toISOString()
      });

      res.json({ success: true, role: 'author' });
    } catch (error: any) {
      console.error('Become Author Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 6. Secure Download Access
  apiRouter.get('/download/:bookId', async (req, res) => {
    try {
      const { bookId } = req.params;
      const { userId } = req.query;

      if (!db) throw new Error('Database not connected');

      // Check if user has a successful order for this book
      const q = query(collection(db, 'orders'), 
        where('userId', '==', userId),
        where('status', '==', 'success')
      );
      const ordersSnapshot = await getDocs(q);

      let hasAccess = false;
      for (const d of ordersSnapshot.docs) {
        const order = d.data();
        if (order.items && order.items.includes(bookId)) {
          hasAccess = true;
          break;
        }
      }

      if (!hasAccess) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const bookDoc = await getDoc(doc(db, 'books', bookId));
      if (!bookDoc.exists()) return res.status(404).json({ error: 'Book not found' });
      
      const bookData = bookDoc.data();
      res.json({ downloadUrl: bookData?.fileUrl });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // API 404 handler
  apiRouter.all('*', (req, res) => {
    res.status(404).json({ error: `API route ${req.method} ${req.url} not found` });
  });

  // Mounting API router
  app.use('/api', apiRouter);

  app.use('/uploads', express.static(uploadDir));
  app.use(express.static(path.join(process.cwd(), 'public')));
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
