import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/analytics/overview";

interface AnalyticsData {
  success: boolean;

  summary: {
    totalRepairs: number;
    completedRepairs: number;
    pendingRepairs: number;
    cancelledRepairs: number;
    totalRevenue: number;
    averageRepairCost: number;
  };

  commonFaults: {
    fault: string;
    count: number;
  }[];

  popularBrands: {
    brand: string;
    count: number;
  }[];

  popularParts: {
    part: string;
    quantity: number;
  }[];

  statusBreakdown: {
    [key: string]: number;
  };
}

const AIIntelligence: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to load analytics");
      }

      const result = await response.json();

      setData(result);
    } catch (err) {
      console.error(err);
      setError("Unable to load AI analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>🤖 AI Intelligence</h1>
            <p>Analyzing TechCare repair data...</p>
          </div>
        </div>

        <div className="loading-box">
          Loading AI analytics...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>🤖 AI Intelligence</h1>
            <p>Smart repair analysis and insights</p>
          </div>
        </div>

        <div className="error-box">
          {error || "No analytics data available."}
        </div>

        <button className="primary-btn" onClick={loadAnalytics}>
          🔄 Retry
        </button>
      </div>
    );
  }

  const summary = data.summary;

  const completionRate =
    summary.totalRepairs > 0
      ? ((summary.completedRepairs / summary.totalRepairs) * 100).toFixed(1)
      : "0";

  const getStatusCount = (status: string) => {
    return data.statusBreakdown[status] || 0;
  };

  return (
    <div className="page-container">

      {/* HEADER */}
      <div className="page-header">
        <div>
          <h1>🤖 AI Intelligence</h1>
          <p>
            AI-powered repair analytics and business insights
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={loadAnalytics}
        >
          🔄 Refresh Analysis
        </button>
      </div>

      {/* AI STATUS */}
      <div className="ai-banner">
        <div className="ai-icon">
          🤖
        </div>

        <div>
          <h2>TechCare AI Analysis</h2>
          <p>
            AI is analyzing repair history, faults, inventory usage
            and repair costs.
          </p>
        </div>

        <div className="ai-status">
          ● LIVE
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon">🔧</div>
          <div>
            <span>Total Repairs</span>
            <h2>{summary.totalRepairs}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div>
            <span>Completed</span>
            <h2>{summary.completedRepairs}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div>
            <span>Pending</span>
            <h2>{summary.pendingRepairs}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div>
            <span>Total Revenue</span>
            <h2>
              Rs.{" "}
              {summary.totalRevenue.toLocaleString()}
            </h2>
          </div>
        </div>

      </div>

      {/* SECOND ROW */}
      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div>
            <span>Completion Rate</span>
            <h2>{completionRate}%</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💵</div>
          <div>
            <span>Average Repair Cost</span>
            <h2>
              Rs.{" "}
              {Math.round(
                summary.averageRepairCost
              ).toLocaleString()}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div>
            <span>Cancelled</span>
            <h2>{summary.cancelledRepairs}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div>
            <span>Parts Tracked</span>
            <h2>{data.popularParts.length}</h2>
          </div>
        </div>

      </div>

      {/* ANALYTICS GRID */}
      <div className="analytics-grid">

        {/* COMMON FAULTS */}
        <div className="analytics-card">

          <div className="card-header">
            <div>
              <h2>🔧 Common Faults</h2>
              <p>Most frequently reported problems</p>
            </div>
          </div>

          {data.commonFaults.length === 0 ? (
            <div className="empty-state">
              No fault data available.
            </div>
          ) : (
            <div className="analysis-list">

              {data.commonFaults.map((item, index) => {

                const max =
                  data.commonFaults[0]?.count || 1;

                const percentage =
                  (item.count / max) * 100;

                return (
                  <div
                    className="analysis-item"
                    key={index}
                  >

                    <div className="analysis-top">
                      <span>
                        {index + 1}. {item.fault}
                      </span>

                      <strong>
                        {item.count}
                      </strong>
                    </div>

                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                  </div>
                );
              })}

            </div>
          )}

        </div>

        {/* POPULAR BRANDS */}
        <div className="analytics-card">

          <div className="card-header">
            <div>
              <h2>💻 Popular Laptop Brands</h2>
              <p>Brands receiving the most repairs</p>
            </div>
          </div>

          {data.popularBrands.length === 0 ? (
            <div className="empty-state">
              No brand data available.
            </div>
          ) : (
            <div className="analysis-list">

              {data.popularBrands.map(
                (item, index) => {

                  const max =
                    data.popularBrands[0]?.count || 1;

                  const percentage =
                    (item.count / max) * 100;

                  return (
                    <div
                      className="analysis-item"
                      key={index}
                    >

                      <div className="analysis-top">
                        <span>
                          {index + 1}. {item.brand}
                        </span>

                        <strong>
                          {item.count}
                        </strong>
                      </div>

                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>

                    </div>
                  );
                }
              )}

            </div>
          )}

        </div>

      </div>

      {/* PARTS + STATUS */}
      <div className="analytics-grid">

        {/* PARTS */}
        <div className="analytics-card">

          <div className="card-header">
            <div>
              <h2>📦 Most Used Parts</h2>
              <p>Inventory consumption from repairs</p>
            </div>
          </div>

          {data.popularParts.length === 0 ? (
            <div className="empty-state">
              No parts usage data available.
            </div>
          ) : (
            <div className="analysis-list">

              {data.popularParts.map(
                (item, index) => (
                  <div
                    className="simple-row"
                    key={index}
                  >
                    <div>
                      <span className="rank">
                        #{index + 1}
                      </span>

                      <strong>
                        {item.part}
                      </strong>
                    </div>

                    <span className="quantity">
                      {item.quantity} used
                    </span>
                  </div>
                )
              )}

            </div>
          )}

        </div>

        {/* STATUS */}
        <div className="analytics-card">

          <div className="card-header">
            <div>
              <h2>📊 Repair Status</h2>
              <p>Current repair workflow</p>
            </div>
          </div>

          <div className="status-list">

            <div className="status-row">
              <span>Received</span>
              <strong>
                {getStatusCount("Received")}
              </strong>
            </div>

            <div className="status-row">
              <span>Diagnosing</span>
              <strong>
                {getStatusCount("Diagnosing")}
              </strong>
            </div>

            <div className="status-row">
              <span>Waiting</span>
              <strong>
                {getStatusCount("Waiting")}
              </strong>
            </div>

            <div className="status-row">
              <span>Repairing</span>
              <strong>
                {getStatusCount("Repairing")}
              </strong>
            </div>

            <div className="status-row">
              <span>Completed</span>
              <strong>
                {getStatusCount("Completed")}
              </strong>
            </div>

            <div className="status-row">
              <span>Delivered</span>
              <strong>
                {getStatusCount("Delivered")}
              </strong>
            </div>

            <div className="status-row">
              <span>Cancelled</span>
              <strong>
                {getStatusCount("Cancelled")}
              </strong>
            </div>

          </div>

        </div>

      </div>

      {/* AI INSIGHTS */}
      <div className="ai-insights-card">

        <div className="card-header">
          <div>
            <h2>🧠 AI Generated Insights</h2>
            <p>
              Automatically generated from current repair data
            </p>
          </div>
        </div>

        <div className="insights-grid">

          <div className="insight">
            <div className="insight-icon">🔧</div>

            <div>
              <h3>Fault Pattern</h3>

              <p>
                {data.commonFaults.length > 0
                  ? `The most frequently recorded fault is "${data.commonFaults[0].fault}".`
                  : "More repair data is required to identify fault patterns."}
              </p>
            </div>
          </div>

          <div className="insight">
            <div className="insight-icon">💻</div>

            <div>
              <h3>Brand Pattern</h3>

              <p>
                {data.popularBrands.length > 0
                  ? `${data.popularBrands[0].brand} currently has the highest number of recorded repairs.`
                  : "More repair data is required to identify brand patterns."}
              </p>
            </div>
          </div>

          <div className="insight">
            <div className="insight-icon">📦</div>

            <div>
              <h3>Inventory Usage</h3>

              <p>
                {data.popularParts.length > 0
                  ? `${data.popularParts[0].part} is currently the most frequently used tracked part.`
                  : "No parts usage data is available yet."}
              </p>
            </div>
          </div>

          <div className="insight">
            <div className="insight-icon">💰</div>

            <div>
              <h3>Revenue Analysis</h3>

              <p>
                The average recorded repair cost is{" "}
                <strong>
                  Rs.{" "}
                  {Math.round(
                    summary.averageRepairCost
                  ).toLocaleString()}
                </strong>
                .
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AIIntelligence;