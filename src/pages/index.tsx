import type { NextPage } from 'next';
import { CesiumMap } from '../components/CesiumMap';

const Home: NextPage = () => {
  return (
    <main className="min-h-screen">
      <CesiumMap />
    </main>
  );
};

export default Home;
