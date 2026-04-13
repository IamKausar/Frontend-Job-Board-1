import { useState, useEffect } from "react";

const NewsItem = ({ job }) => {
  const date = new Date(job.time * 1000).toLocaleDateString();
  return (
    <div style={{ border: "1px solid #ccc", margin: "10px", padding: "10px" }}>
      <h4>
        {job.url ? (
          <a href={job.url} target="_blank" rel="noreferrer">
            {job.title}
          </a>
        ) : (
          job.title
        )}
      </h4>
      <p>
        By: {job.by} | {date}
      </p>
    </div>
  );
};

export default function App() {
  const [jobIds, setJobIds] = useState([]);
  const [jobDetails, setJobDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const PAGE_SIZE = 6;

  // 1. Fetch the IDs list first
  const fetchIds = async () => {
    const res = await fetch(
      "https://hacker-news.firebaseio.com/v0/jobstories.json"
    );
    const ids = await res.json();
    console.log(ids);
    setJobIds(ids);
  };

  // 2. Fetch details for a specific slice of IDs
  const fetchJobDetails = async (ids) => {
    if (!ids || ids.length === 0) return;
    setLoading(true);

    try {
      const promises = ids.map(async (id) => {
        const res = await fetch(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`
        );
        return await res.json();
      });

      const results = await Promise.all(promises); // Resolve all promises at once
      setJobDetails((prev) => {
        // 1. Get a list of IDs we already have
        const existingIds = new Set(prev.map((job) => job.id));

        // 2. Only add results that aren't already in the list
        const newUniqueResults = results.filter(
          (job) => !existingIds.has(job.id)
        );

        return [...prev, ...newUniqueResults];
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIds();
  }, []);

  // 3. Trigger initial batch once IDs are loaded
  useEffect(() => {
    if (jobIds.length > 0 && jobDetails.length === 0) {
      const firstBatch = jobIds.slice(0, PAGE_SIZE);
      fetchJobDetails(firstBatch);
    }
  }, [jobIds]);

  const handleLoadMore = () => {
    const nextBatch = jobIds.slice(
      jobDetails.length,
      jobDetails.length + PAGE_SIZE
    );
    fetchJobDetails(nextBatch);
  };

  return (
    <div>
      <h1>Hacker News Jobs Board</h1>
      <div>
        {jobDetails.map((job) => (
          <NewsItem key={job.id} job={job} />
        ))}
      </div>

      {loading && <p>Loading...</p>}

      {/* Only show button if there are more IDs to fetch and not currently loading */}
      {!loading && jobDetails.length < jobIds.length && (
        <button onClick={handleLoadMore}>Load More</button>
      )}
    </div>
  );
}
