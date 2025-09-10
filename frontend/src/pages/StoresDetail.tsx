import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { storesAPI, ratingsAPI } from "../services/api";

interface Store {
  _id: string;
  name: string;
  description: string;
  category: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  averageRating: number;
  ratingCount: number;
}

interface Rating {
  _id: string;
  user: { name: string };
  rating: number;
  comment: string;
  createdAt: string;
}

const StoreDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [store, setStore] = useState<Store | null>(null);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [userRating, setUserRating] = useState({ rating: 5, comment: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      fetchStoreDetails();
      fetchRatings();
    }
  }, [id]);

  const fetchStoreDetails = async () => {
    try {
      const res = await storesAPI.getById(Number(id));
      setStore(res.data);
    } catch (err) {
      setError("Failed to fetch store details");
    } finally {
      setLoading(false);
    }
  };

  const fetchRatings = async () => {
    try {
      const res = await ratingsAPI.getByStore(Number(id));
      setRatings(res.data);
    } catch (err) {
      console.error("Error fetching ratings:", err);
    }
  };

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await ratingsAPI.create({ storeId: id, ...userRating });
      setUserRating({ rating: 5, comment: "" });
      fetchStoreDetails();
      fetchRatings();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to submit rating");
    } finally {
      setSubmitting(false);
    }
  };

  const renderRatingStars = (rating: number) => {
    return [...Array(5)].map((_, i) =>
      i + 1 <= rating ? (
        <i key={i} className="fas fa-star text-warning"></i>
      ) : (
        <i key={i} className="far fa-star text-warning"></i>
      )
    );
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">{error || "Store not found"}</div>
        <button className="btn btn-primary" onClick={() => navigate("/stores")}>
          Back to Stores
        </button>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <button
        className="btn btn-outline-secondary mb-4"
        onClick={() => navigate("/stores")}
      >
        <i className="fas fa-arrow-left me-2"></i>Back to Stores
      </button>

      <div className="row">
        <div className="col-md-8">
          <div className="card mb-4">
            <div className="card-body">
              <h2 className="card-title">{store.name}</h2>
              <p className="text-muted">{store.category}</p>
              <p>{store.description}</p>

              {store.location && (
                <div className="mt-3">
                  <h5>Location</h5>
                  <p>
                    {store.location.address}
                    <br />
                    {store.location.city}, {store.location.state}{" "}
                    {store.location.zipCode}
                  </p>
                </div>
              )}

              <div className="d-flex align-items-center mt-3">
                <div className="me-3">
                  {renderRatingStars(store.averageRating)}
                  <span className="ms-2">
                    {store.averageRating.toFixed(1)} ({store.ratingCount} reviews)
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Rate this Store</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmitRating}>
                <div className="mb-3">
                  <label className="form-label">Your Rating</label>
                  <div>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="btn btn-link p-1"
                        onClick={() =>
                          setUserRating({ ...userRating, rating: star })
                        }
                      >
                        <i
                          className={`fas fa-star ${
                            star <= userRating.rating
                              ? "text-warning"
                              : "text-muted"
                          }`}
                          style={{ fontSize: "1.5rem" }}
                        ></i>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="comment" className="form-label">
                    Your Review
                  </label>
                  <textarea
                    className="form-control"
                    id="comment"
                    rows={4}
                    value={userRating.comment}
                    onChange={(e) =>
                      setUserRating({ ...userRating, comment: e.target.value })
                    }
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Recent Reviews</h5>
            </div>
            <div className="card-body">
              {ratings.length === 0 ? (
                <p className="text-muted">
                  No reviews yet. Be the first to review!
                </p>
              ) : (
                ratings.map((rating) => (
                  <div key={rating._id} className="mb-3 pb-3 border-bottom">
                    <div className="d-flex justify-content-between">
                      <strong>{rating.user.name}</strong>
                      <div>{renderRatingStars(rating.rating)}</div>
                    </div>
                    <p className="mb-1">{rating.comment}</p>
                    <small className="text-muted">
                      {new Date(rating.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreDetail;
