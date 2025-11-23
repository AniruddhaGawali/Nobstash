import React, { useEffect, useState } from 'react';

const Pagination = ({ data, setPaginatedData, itemsPerPage, maxVisiblePages }) => {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(data.length / itemsPerPage);

  const getVisiblePages = () => {
    let start = Math.max(currentPage - Math.floor(maxVisiblePages / 2), 1);
    let end = start + maxVisiblePages - 1;

    if (end > totalPages) {
      end = totalPages;
      start = Math.max(end - maxVisiblePages + 1, 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  useEffect(() => {
    const paginated = data.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );

    setPaginatedData((prevPaginatedData) => {
      // Only update state if the paginated data has changed
      if (JSON.stringify(prevPaginatedData) !== JSON.stringify(paginated)) {
        return paginated;
      }
      return prevPaginatedData;
    });
  }, [data, currentPage, itemsPerPage]);

  return (
    <div className="flex justify-center mt-4">
      <button
        className="p-2 border rounded shadow mx-1 bg-gray-800 text-white"
        onClick={() => setCurrentPage(1)}
        disabled={currentPage === 1}
      >
        &lt;&lt;
      </button>
      <button
        className="p-2 border rounded shadow mx-1 bg-gray-800 text-white"
        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
        disabled={currentPage === 1}
      >
        &lt;
      </button>
      {getVisiblePages().map((page) => (
        <button
          key={page}
          className={`p-2 border rounded shadow mx-1 ${currentPage === page ? "bg-gray-800 text-white" : ""}`}
          onClick={() => setCurrentPage(page)}
        >
          {page}
        </button>
      ))}
      <button
        className="p-2 border rounded shadow mx-1 bg-gray-800 text-white"
        onClick={() =>
          setCurrentPage((prev) =>
            Math.min(prev + 1, totalPages)
          )
        }
        disabled={currentPage === totalPages}
      >
        &gt;
      </button>
      <button
        className="p-2 border rounded shadow mx-1 bg-gray-800 text-white"
        onClick={() => setCurrentPage(totalPages)}
        disabled={currentPage === totalPages}
      >
        &gt;&gt;
      </button>
    </div>
  );
};

export default Pagination;
