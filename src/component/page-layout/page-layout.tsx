import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from 'component/header/header';

const PageLayout: React.FC = () => {
  return (
    <div className="page-layout">
      <Header />
      <main className="page-content">
          <Outlet />
      </main>
    </div>
  );
};

export default PageLayout;
