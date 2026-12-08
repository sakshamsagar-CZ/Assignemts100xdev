import './App.css';
import { Assignment1 } from './components/Assignment1';
import { Assignment2 } from './components/Assignment2';

export default function App() {
  return <main className="hooks-page"><h1>useRef assignments</h1><section><h2>1. Focus an input</h2><Assignment1 /></section><section><h2>2. Track renders without state</h2><Assignment2 /></section></main>;
}
