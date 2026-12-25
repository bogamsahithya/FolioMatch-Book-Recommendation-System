import appPyRaw from '../../book-recommendation-system/app.py?raw';
import dataPyRaw from '../../book-recommendation-system/data.py?raw';
import recommendationPyRaw from '../../book-recommendation-system/recommendation.py?raw';
import booksCsvRaw from '../../book-recommendation-system/books.csv?raw';
import requirementsTxtRaw from '../../book-recommendation-system/requirements.txt?raw';
import readmeMdRaw from '../../book-recommendation-system/README.md?raw';
import { strToU8, zipSync } from 'fflate';

export interface ProjectFileEntry {
  filename: string;
  language: string;
  description: string;
  content: string;
}

export const PYTHON_PROJECT_FILES: ProjectFileEntry[] = [
  {
    filename: 'app.py',
    language: 'python',
    description: 'Streamlit frontend with all 6 pages, sidebar navigation, Plotly charts, and live recommendation UI.',
    content: appPyRaw,
  },
  {
    filename: 'recommendation.py',
    language: 'python',
    description: 'Scikit-learn TF-IDF Vectorizer & Cosine Similarity content-based recommendation engine.',
    content: recommendationPyRaw,
  },
  {
    filename: 'data.py',
    language: 'python',
    description: 'Pandas CSV loader with missing-value handling, duplicate removal, and JSON reading history storage.',
    content: dataPyRaw,
  },
  {
    filename: 'books.csv',
    language: 'csv',
    description: 'Curated 120-book dataset with Book ID, Title, Author, Genre, Description, Rating, Language, and Year.',
    content: booksCsvRaw,
  },
  {
    filename: 'requirements.txt',
    language: 'text',
    description: 'Pinned minimum Python dependencies for Streamlit, Pandas, Scikit-learn, NumPy, and Plotly.',
    content: requirementsTxtRaw,
  },
  {
    filename: 'README.md',
    language: 'markdown',
    description: 'Beginner-friendly installation, virtual environment, and VS Code execution guide.',
    content: readmeMdRaw,
  },
];

export function downloadSingleFile(file: ProjectFileEntry): void {
  const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = file.filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadProjectZip(): void {
  const zipEntries: Record<string, Uint8Array> = {};
  for (const file of PYTHON_PROJECT_FILES) {
    zipEntries[`book-recommendation-system/${file.filename}`] = strToU8(file.content);
  }
  const zipped = zipSync(zipEntries, { level: 6 });
  const arrayCopy = new Uint8Array(zipped.length);
  arrayCopy.set(zipped);
  const blob = new Blob([arrayCopy], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'book-recommendation-system.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
