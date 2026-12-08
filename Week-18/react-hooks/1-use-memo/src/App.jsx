import './App.css';
import { Assignment1 } from './components/Assignment1';
import { Assignment2 } from './components/Assignment2';
import { Assignment3 } from './components/Assignment3';

export default function App() {
  return <main className="hooks-page"><h1>useMemo assignments</h1><section><h2>1. Memoized factorial</h2><Assignment1 /></section><section><h2>2. Memoized list filtering</h2><Assignment2 /></section><section><h2>3. Memoized total calculation</h2><Assignment3 /></section></main>;
}
