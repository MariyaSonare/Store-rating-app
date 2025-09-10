import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { usersAPI, ratingsAPI } from "../services/api";

interface UserRating {
  _id: string;
  store: { _id: string; name: string };
  rating: number;
  comment: string;
  createdAt: string;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [userRatings, setUserRatings] = useState<UserRating[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserRatings();
  }, []);

  const fetchUserRatings = async () => {
    try {
      const res = await usersAPI.getProfile();
      setUserRatings(res.data.ratings || []); // assuming backend sends ratings in profile
    } catch (err) {
      console.error("Error fetching user ratings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRating = async (ratingId: string) => {
    if (!window.confirm("Are you sure you want to delete this rating?")) return;
    try {
      await ratingsAPI.delete(ratingId);
      setUserRatings(userRatings.filter((r) => r._id !== ratingId));
    } catch (err) {
      alert("Failed to delete rating");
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

  return (
    <div className="container mt-4">
      <div className="row">
        {/* Sidebar */}
        <div className="col-md-4">
          <div className="card">
            <div className="card-body text-center">
              <div
                className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: "80px", height: "80px" }}
              >
                <i className="fas fa-user text-white fa-2x"></i>
              </div>
              <h4>{user?.name}</h4>
              <p className="text-muted">{user?.email}</p>
              <button className="btn btn-outline-danger btn-sm" onClick={logout}>
                Logout
              </button>
            </div>
          </div>

          <div className="card mt-4">
            <div className="card-body">
              <h5 className="card-title">Quick Actions</h5>
              <Link to="/stores" className="btn btn-primary w-100 mb-2">
                Browse Stores
              </Link>
              <button className="btn btn-outline-secondary w-100">
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="col-md-8">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Your Ratings</h5>
              <span className="badge bg-primary">{userRatings.length} reviews</span>
            </div>
            <div className="card-body">
              {userRatings.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-star fa-3x text-muted mb-3"></i>
                  <p>You haven't rated any stores yet.</p>
                  <Link to="/stores" className="btn btn-primary">
                    Browse Stores
                  </Link>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {userRatings.map((rating) => (
                    <div key={rating._id} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1">
                            <Link
                              to={`/stores/${rating.store._id}`}
                              className="text-decoration-none"
                            >
                              {rating.store.name}
                            </Link>
                          </h6>
                          <div className="mb-1">{renderRatingStars(rating.rating)}</div>
                          <p className="mb-1">{rating.comment}</p>
                          <small className="text-muted">
                            Rated on {new Date(rating.createdAt).toLocaleDateString()}
                          </small>
                        </div>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteRating(rating._id)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
