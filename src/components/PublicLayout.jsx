import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ProductModal from './ProductModal';
import SampleModal from './SampleModal';

export default function PublicLayout() {
  return (
    <>
      <Header />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
      <ProductModal />
      <SampleModal />
    </>
  );
}
