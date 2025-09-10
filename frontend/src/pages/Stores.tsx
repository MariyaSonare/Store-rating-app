import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { storesAPI } from "../services/api";

interface Store {
  _id: string;
  name: string;
  description: string;
  category: string;
  averageRating: number;
  ratingCount: number;
}

const Stores: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [filteredStores, setFilteredStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await storesAPI.getAll();
        setStores(res.data);
        setFilteredStores(res.data);
      } catch (err: any) {
        setError("Failed to fetch stores");
      } finally {
        setLoading(false);
      }
    };

    fetchStores();
  }, []);

  useEffect(() => {
    let results = stores;

    // Apply search filter
    if (searchTerm) {
      results = results.filter(
        (store) =>
          store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (categoryFilter) {
      results = results.filter(
        (store) =>
          store.category.toLowerCase() === categoryFilter.toLowerCase()
      );
    }

    setFilteredStores(results);
  }, [searchTerm, categoryFilter, stores]);

  const renderRatingStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<i key={i} className="fas fa-star text-warning"></i>);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(
          <i key={i} className="fas fa-star-half-alt text-warning"></i>
        );
      } else {
        stars.push(<i key={i} className="far fa-star text-warning"></i>);
      }
    }

    return stars;
  };

  // Get unique categories for filter dropdown
  const categories = Array.from(new Set(stores.map((store) => store.category)));

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>All Stores</h2>
        <div className="d-flex flex-wrap gap-2">
          <div className="position-relative">
            <input
              type="text"
              className="form-control"
              placeholder="Search stores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ minWidth: "200px" }}
            />
            <i className="fas fa-search position-absolute top-50 end-0 translate-middle-y me-3 text-muted"></i>
          </div>
          <select
            className="form-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredStores.length === 0 ? (
        <div className="text-center py-5">
          <i className="fas fa-store-slash fa-3x text-muted mb-3"></i>
          <h5>No stores found</h5>
          <p className="text-muted">
            {searchTerm || categoryFilter
              ? "Try adjusting your search or filter criteria"
              : "No stores available yet"}
          </p>
          {(searchTerm || categoryFilter) && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setSearchTerm("");
                setCategoryFilter("");
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="row">
            {filteredStores.map((store) => (
              <div key={store._id} className="col-md-6 col-lg-4 mb-4">
                <div className="card h-100 shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title">{store.name}</h5>
                    <p className="card-text text-muted">{store.description}</p>
                    <div className="mb-2">
                      <span className="badge bg-secondary">
                        {store.category}
                      </span>
                    </div>
                    <div className="mb-2">
                      {renderRatingStars(store.averageRating)}
                      <span className="ms-2 text-muted">
                        ({store.ratingCount}{" "}
                        {store.ratingCount === 1 ? "review" : "reviews"})
                      </span>
                    </div>
                  </div>
                  <div className="card-footer bg-white border-0">
                    <Link
                      to={`/stores/${store._id}`}
                      className="btn btn-primary btn-sm w-100"
                    >
                      View Details & Rate
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredStores.length > 9 && (
            <div className="d-flex justify-content-center mt-4">
              <button className="btn btn-outline-primary">Load More Stores</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Stores;
