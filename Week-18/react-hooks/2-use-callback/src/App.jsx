import './App.css';
import { Assignment1 } from './components/Assignment1';
import { Assignment2 } from './components/Assignment2';

export default function App() {
  return <main className="hooks-page"><h1>useCallback assignments</h1><section><h2>1. Stable counter callbacks</h2><Assignment1 /></section><section><h2>2. Stable alert callback</h2><Assignment2 /></section></main>;
}
