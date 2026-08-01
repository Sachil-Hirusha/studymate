import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

import { connectDB } from '../src/lib/mongodb.js';
import Note from '../src/models/Note.js';

const seedNotes = [
  {
    title: 'React Hooks — useState & useEffect',
    subject: 'Computer Science',
    content: `React Hooks are functions that let you "hook into" React state and lifecycle features from function components.

useState is the most basic Hook. It returns a stateful value and a function to update it. During the initial render, the returned state is the same as the value passed as the first argument. The setState function is used to update the state — it accepts a new state value and enqueues a re-render of the component.

useEffect lets you perform side effects in function components. Data fetching, setting up a subscription, and manually changing the DOM are all examples of side effects. By default, useEffect runs after every render, but you can control when it runs by passing a dependency array as the second argument. An empty array means the effect runs only once after the initial render.

Key rules:
- Only call Hooks at the top level (not inside loops, conditions, or nested functions)
- Only call Hooks from React function components or custom Hooks
- Custom Hooks let you extract component logic into reusable functions`,
    summary: {
      bullets: [
        'useState provides state management in functional components, returning a value and setter function',
        'useEffect handles side effects like data fetching and DOM manipulation, with dependency array control',
        'Hooks must be called at the top level of components and only from React functions'
      ],
      quizQuestion: 'What does passing an empty array [] as the second argument to useEffect accomplish?'
    }
  },
  {
    title: 'Machine Learning — Supervised vs Unsupervised',
    subject: 'Computer Science',
    content: `Supervised learning is a type of machine learning where the model is trained on a labeled dataset. Each training example is a pair consisting of an input object and a desired output value. The algorithm learns to map inputs to outputs and can then make predictions on new, unseen data. Common supervised learning algorithms include Linear Regression, Logistic Regression, Decision Trees, Random Forests, Support Vector Machines (SVM), and Neural Networks.

Unsupervised learning involves training on data without explicit labels. The algorithm tries to find hidden patterns, groupings, or structure in the data. Common tasks include clustering (grouping similar data points), dimensionality reduction, and anomaly detection. Popular algorithms include K-Means, DBSCAN, Hierarchical Clustering, PCA, and Autoencoders.

The key difference is that supervised learning requires labeled data and predicts outcomes, while unsupervised learning works with unlabeled data to discover underlying patterns. Semi-supervised learning sits in between, using a small amount of labeled data with a large amount of unlabeled data.`
  },
  {
    title: 'The French Revolution — Key Events',
    subject: 'History',
    content: `The French Revolution (1789-1799) was a period of radical political and societal change in France. It began with the Estates-General of 1789 and ended with the rise of Napoleon Bonaparte.

Key events:
1. Estates-General (May 1789): King Louis XVI convened the Estates-General to address France's financial crisis. The Third Estate broke away to form the National Assembly.
2. Storming of the Bastille (July 14, 1789): Parisians stormed the Bastille prison, a symbol of royal tyranny.
3. Declaration of the Rights of Man (August 1789): Established fundamental rights for citizens.
4. Women's March on Versailles (October 1789): Thousands of women marched to Versailles demanding bread.
5. Reign of Terror (1793-1794): Led by Robespierre, thousands were executed by guillotine.
6. Rise of Napoleon (1799): Napoleon seized power in a coup, ending the revolutionary period.

The revolution abolished the feudal system, established a republic, and spread ideas of liberty, equality, and fraternity across Europe.`,
    summary: {
      bullets: [
        'The revolution began with the Estates-General in 1789 and the formation of the National Assembly by the Third Estate',
        'The Reign of Terror (1793-1794) under Robespierre saw mass executions by guillotine',
        'Napoleon Bonaparte\'s coup in 1799 marked the end of the revolutionary period and the beginning of the Napoleonic era'
      ],
      quizQuestion: 'What event on July 14, 1789, symbolized the people\'s revolt against royal tyranny?'
    }
  },
  {
    title: 'Linear Algebra — Matrix Operations',
    subject: 'Mathematics',
    content: `Matrix operations are fundamental to linear algebra and have applications in computer graphics, machine learning, and physics simulations.

Matrix Addition: Two matrices of the same dimensions can be added by adding corresponding elements. A + B = C where c_ij = a_ij + b_ij.

Matrix Multiplication: For A (m×n) and B (n×p), the product C = AB is an m×p matrix where c_ij = sum of (a_ik × b_kj) for k=1 to n. Matrix multiplication is not commutative (AB ≠ BA in general).

Transpose: The transpose of a matrix A, denoted A^T, is obtained by flipping the matrix over its diagonal — rows become columns and columns become rows.

Determinant: A scalar value computed from a square matrix. A non-zero determinant means the matrix is invertible. For a 2×2 matrix [[a,b],[c,d]], det = ad - bc.

Inverse: A matrix A^(-1) such that A × A^(-1) = I (identity matrix). Only square matrices with non-zero determinants have inverses. Used for solving systems of linear equations.`
  },
  {
    title: 'Cell Biology — Organelles & Functions',
    subject: 'Biology',
    content: `Eukaryotic cells contain membrane-bound organelles, each with specialized functions:

Nucleus: Contains the cell's genetic material (DNA). Surrounded by a nuclear envelope with pores. Site of DNA replication and transcription.

Mitochondria: The "powerhouse" of the cell. Site of cellular respiration where ATP is produced through the Krebs cycle and oxidative phosphorylation. Has its own DNA.

Endoplasmic Reticulum (ER): Rough ER is studded with ribosomes and synthesizes proteins. Smooth ER synthesizes lipids and detoxifies harmful substances.

Golgi Apparatus: Modifies, sorts, and packages proteins and lipids for secretion or delivery to other organelles.

Lysosomes: Contain digestive enzymes that break down waste materials, cellular debris, and foreign invaders.

Ribosomes: Sites of protein synthesis. Can be free in cytoplasm or bound to rough ER.

Chloroplasts (plant cells): Site of photosynthesis. Contain chlorophyll and have their own DNA.

Cell Membrane: Phospholipid bilayer with embedded proteins. Controls what enters and exits the cell through selective permeability.`,
    summary: {
      bullets: [
        'The nucleus houses DNA and controls cellular activities through transcription',
        'Mitochondria produce ATP via cellular respiration and contain their own DNA',
        'The endomembrane system (ER, Golgi, Lysosomes) handles protein synthesis, modification, and waste disposal'
      ],
      quizQuestion: 'Which organelle is responsible for modifying, sorting, and packaging proteins for secretion?'
    }
  },
  {
    title: 'JavaScript Promises & Async/Await',
    subject: 'Computer Science',
    content: `Promises in JavaScript represent the eventual completion (or failure) of an asynchronous operation. A Promise is in one of three states: pending, fulfilled, or rejected.

Creating a Promise:
const promise = new Promise((resolve, reject) => {
  // async operation
  if (success) resolve(result);
  else reject(error);
});

Promise chaining with .then() and .catch():
fetch('/api/data')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error(error));

Async/Await is syntactic sugar over Promises that makes asynchronous code look synchronous:
async function fetchData() {
  try {
    const response = await fetch('/api/data');
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

Key utilities:
- Promise.all(): Waits for all promises to resolve, fails if any reject
- Promise.race(): Resolves/rejects as soon as one promise settles
- Promise.allSettled(): Waits for all promises to settle regardless of outcome

Error handling in async/await uses try/catch blocks. Always handle rejections to avoid unhandled promise rejections.`
  },
  {
    title: 'World War II — Causes & Major Events',
    subject: 'History',
    content: `World War II (1939-1945) was the deadliest conflict in human history, involving most of the world's nations.

Primary Causes:
1. Treaty of Versailles (1919): Harsh terms on Germany after WWI created resentment and economic hardship.
2. Rise of Fascism: Mussolini in Italy (1922) and Hitler in Germany (1933) established totalitarian regimes.
3. Failure of Appeasement: Britain and France's policy of conceding to Hitler's demands (e.g., Munich Agreement 1938) emboldened further aggression.
4. Japanese Expansionism: Japan's invasion of Manchuria (1931) and China (1937).

Major Events:
- September 1, 1939: Germany invades Poland — war begins
- 1940: Fall of France, Battle of Britain
- June 1941: Operation Barbarossa — Germany invades USSR
- December 7, 1941: Pearl Harbor attack — US enters the war
- 1942-1943: Battle of Stalingrad (turning point on Eastern Front)
- June 6, 1944: D-Day — Allied invasion of Normandy
- May 8, 1945: VE Day — Germany surrenders
- August 1945: Atomic bombs on Hiroshima & Nagasaki — Japan surrenders

The war resulted in 70-85 million deaths and led to the Cold War between the US and USSR.`
  },
  {
    title: 'Calculus — Derivatives & Integrals',
    subject: 'Mathematics',
    content: `Derivatives measure the rate of change of a function. The derivative of f(x) at point x is defined as the limit: f'(x) = lim(h→0) [f(x+h) - f(x)] / h

Basic derivative rules:
- Power Rule: d/dx(x^n) = nx^(n-1)
- Product Rule: d/dx(uv) = u'v + uv'
- Quotient Rule: d/dx(u/v) = (u'v - uv') / v²
- Chain Rule: d/dx(f(g(x))) = f'(g(x)) × g'(x)

Common derivatives: d/dx(sin x) = cos x, d/dx(cos x) = -sin x, d/dx(e^x) = e^x, d/dx(ln x) = 1/x

Integrals are the reverse operation of derivatives. The indefinite integral ∫f(x)dx = F(x) + C where F'(x) = f(x).

The definite integral ∫[a,b] f(x)dx represents the area under the curve f(x) from x=a to x=b.

Fundamental Theorem of Calculus connects differentiation and integration: If F'(x) = f(x), then ∫[a,b] f(x)dx = F(b) - F(a)

Integration techniques include substitution, integration by parts, partial fractions, and trigonometric substitution.`,
    summary: {
      bullets: [
        'Derivatives measure instantaneous rate of change using limit definitions',
        'The Fundamental Theorem of Calculus links differentiation and integration as inverse operations',
        'Master the chain rule, product rule, and basic integration techniques for solving calculus problems'
      ],
      quizQuestion: 'What is the derivative of ln(x) and what integration technique reverses the chain rule?'
    }
  },
  {
    title: 'Data Structures — Arrays vs Linked Lists',
    subject: 'Computer Science',
    content: `Arrays and Linked Lists are two fundamental data structures with different performance characteristics.

Arrays:
- Contiguous memory allocation
- O(1) random access by index
- O(n) insertion/deletion (shifting elements)
- Fixed size (in static arrays) or dynamic resizing
- Better cache locality due to contiguous memory
- Memory efficient (no pointer overhead)

Linked Lists:
- Non-contiguous memory — each node points to the next (and previous in doubly linked)
- O(n) access by index (must traverse)
- O(1) insertion/deletion at known position (just update pointers)
- Dynamic size — grows/shrinks naturally
- Poor cache locality
- Extra memory for pointers

When to use Arrays:
- Need fast random access
- Size is known or rarely changes
- Memory usage is a concern

When to use Linked Lists:
- Frequent insertions/deletions
- Size changes frequently
- Need to implement other structures (stacks, queues, graphs)

Variants: Singly Linked List (one pointer per node), Doubly Linked List (next + prev pointers), Circular Linked List (last node points to first).`
  },
  {
    title: 'Shakespeare — Macbeth Analysis',
    subject: 'English Literature',
    content: `Macbeth is one of Shakespeare's darkest tragedies, exploring themes of ambition, guilt, and the corrupting nature of power.

Plot Overview: Macbeth, a Scottish general, receives a prophecy from three witches that he will become King of Scotland. Spurred by ambition and his wife Lady Macbeth, he murders King Duncan and takes the throne. Consumed by guilt and paranoia, Macbeth becomes a tyrannical ruler, committing more murders to protect his power. Eventually, he is overthrown and killed by Macduff.

Key Themes:
1. Ambition: Macbeth's "vaulting ambition" is his tragic flaw (hamartia) that drives him to murder and tyranny.
2. Guilt: Both Macbeth and Lady Macbeth are haunted by guilt — Macbeth sees Banquo's ghost; Lady Macbeth sleepwalks trying to wash "damned spots" from her hands.
3. Fate vs Free Will: The witches' prophecies raise questions about whether Macbeth was destined to become king or chose his path freely.
4. Appearance vs Reality: "Fair is foul, and foul is fair" — things are not what they seem throughout the play.

Key Quotes: "Is this a dagger which I see before me?", "Out, damned spot!", "Tomorrow, and tomorrow, and tomorrow"`
  }
];

async function seed() {
  console.log('🌱 Starting database seed...\n');

  try {
    await connectDB();
    console.log('✅ Connected to MongoDB\n');

    // Clear existing notes
    const deleteResult = await Note.deleteMany({});
    console.log(`🗑️  Cleared ${deleteResult.deletedCount} existing notes\n`);

    // Insert seed data
    const notes = await Note.insertMany(seedNotes);
    console.log(`📝 Inserted ${notes.length} seed notes:\n`);

    notes.forEach((note, i) => {
      const hasSummary = note.summary?.bullets?.length ? '✨' : '  ';
      console.log(`  ${i + 1}. ${hasSummary} ${note.title} (${note.subject})`);
    });

    console.log('\n🎉 Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seed failed:', error.message);
    process.exit(1);
  }
}

seed();
