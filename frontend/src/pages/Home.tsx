// Home.tsx - The main landing page component
import React from 'react';

const Home: React.FC = () => {
  return (
    <div className="container mt-5">
      <div className="jumbotron">
        <h1 className="display-4">Store Ratings App</h1>
        <p className="lead">Welcome to your store rating application</p>
        <hr className="my-4"/>
        <p>This application will allow users to rate stores and share their experiences.</p>
        <a className="btn btn-primary btn-lg" href="/login">
          Get Started - Login
        </a>
      </div>
    </div>
  );
};

export default Home;