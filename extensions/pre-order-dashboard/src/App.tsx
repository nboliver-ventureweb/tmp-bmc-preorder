import './App.css';

interface AppProps {
  settings: {
    collection: string;
  };
}

function App({ settings }: AppProps) {
  return (
    <>
      <h1>Collection: {settings.collection}</h1>
    </>
  );
}

export default App;
