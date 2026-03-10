import { useState, useEffect, useRef } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader";
import ExcelJS from "exceljs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";


// ---------------- 3D Viewer ----------------
function Model({ url }) {
  // determine extension
  const ext = (url || "").split(".").pop().toLowerCase();

  if (ext === 'glb' || ext === 'gltf') {
    const { scene } = useGLTF(url);
    return <primitive object={scene} scale={1.5} />;
  }

  if (ext === 'obj') {
    const obj = useLoader(OBJLoader, url);
    return <primitive object={obj} scale={1.5} />;
  }

  if (ext === 'stl') {
    const geom = useLoader(STLLoader, url);
    return (
      <mesh geometry={geom}>
        <meshStandardMaterial color="#999999" metalness={0.2} roughness={0.7} />
      </mesh>
    );
  }

  // fallback: try glTF loader
  try {
    const { scene } = useGLTF(url);
    return <primitive object={scene} scale={1.5} />;
  } catch (e) {
    return null;
  }
}

function ThreeDViewer({ fileUrl }) {
  return (
    <Canvas style={{ height: "100%", width: "100%" }}>
      <ambientLight />
      <directionalLight position={[5,5,5]} intensity={0.8} />
      <OrbitControls />
      <Model url={fileUrl.url} />
    </Canvas>
  );
}

// ---------------- PDF Viewer ----------------
function PDFViewer({ fileUrl }) {
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.5);
  const [error, setError] = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!fileUrl) return;

    const loadPDF = async () => {
      let data;
      if (fileUrl.url.startsWith("blob:")) {
        data = await fetch(fileUrl.url).then((res) => res.arrayBuffer());
      } else {
        data = fileUrl.url;
      }

      try {
        let loadingTask;
        if (data instanceof ArrayBuffer) {
          loadingTask = pdfjsLib.getDocument({ data });
        } else {
          // data is a URL string
          loadingTask = pdfjsLib.getDocument({ url: data });
        }
        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        setNumPages(pdf.numPages);
        setCurrentPage(1);
      } catch (error) {
        console.error("Error loading PDF:", error, { fileUrl, data });
      }
    };

    loadPDF();
  }, [fileUrl]);

  useEffect(() => {
    if (!pdfDoc) return;

    const renderPage = async (pageNum) => {
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      if (!canvas) return;
      try {
        const context = canvas.getContext("2d");
        const ratio = window.devicePixelRatio || 1;

        // set backing store size in device pixels
        canvas.width = Math.floor(viewport.width * ratio);
        canvas.height = Math.floor(viewport.height * ratio);
        // set CSS size to the unscaled viewport size
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        // clear to white background to ensure text contrasts
        context.save();
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.restore();

        // Use pdf.js transform array so it renders at device pixel ratio
        const transform = ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : null;
        const renderTask = page.render({ canvasContext: context, viewport, transform });
        await renderTask.promise;
        setError(null);
      } catch (err) {
        console.error('Error rendering PDF page:', err, { pageNum, viewport, fileUrl });
        setError('Failed to render PDF page. See console for details.');
      }
    };

    renderPage(currentPage);
  }, [pdfDoc, currentPage, scale]);

  const goPrev = () => setCurrentPage((p) => Math.max(p - 1, 1));
  const goNext = () => setCurrentPage((p) => Math.min(p + 1, numPages));
  const zoomIn = () => setScale((s) => s + 0.25);
  const zoomOut = () => setScale((s) => Math.max(s - 0.25, 0.25));
  const resetZoom = () => setScale(1.5);
  const printPDF = () => {
    if (!pdfDoc) return;
    pdfDoc.getData().then((data) => {
      const blob = new Blob([data], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url);
      printWindow.focus();
      printWindow.print();
    });
  };

  if (!fileUrl) return <p className="text-center mt-10">Loading PDF...</p>;

  return (
    <div className="flex flex-col h-full w-full p-2 overflow-hidden">
      {/* Toolbar */}
      <div className="flex justify-between items-center mb-2 space-x-2 flex-wrap">
        <div className="flex items-center space-x-1">
          <button onClick={goPrev} disabled={currentPage === 1} className="px-2 py-1 bg-gray-200 rounded disabled:opacity-50">
            Prev
          </button>
          <span>
            Page {currentPage} / {numPages}
          </span>
          <button onClick={goNext} disabled={currentPage === numPages} className="px-2 py-1 bg-gray-200 rounded disabled:opacity-50">
            Next
          </button>
        </div>

        <div className="flex items-center space-x-1 mt-2 sm:mt-0">
          <button onClick={zoomOut} className="px-2 py-1 bg-gray-200 rounded">-</button>
          <span>Zoom</span>
          <button onClick={zoomIn} className="px-2 py-1 bg-gray-200 rounded">+</button>
          <button onClick={resetZoom} className="px-2 py-1 bg-gray-200 rounded">Reset</button>
          <button onClick={printPDF} className="px-2 py-1 bg-gray-200 rounded">Print</button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-auto flex justify-center items-start border">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

// ---------------- Excel Viewer ----------------
function ExcelViewer({ fileUrl }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!fileUrl) {
      setLoading(false);
      return;
    }

    const loadExcel = async () => {
      setLoading(true);
      setError(null);
      try {
        const buffer = await fetch(fileUrl.url).then((res) => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.arrayBuffer();
        });
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer);
        const worksheet = workbook.worksheets[0];

        const data = [];
        worksheet.eachRow((row) => {
          const rowData = row.values.slice(1).map(cell => {
            // Check if the cell value is a complex object (e.g., a formula or rich text).
            if (typeof cell === 'object' && cell !== null) {
              // If the object has a 'result' key (from a formula), display the result.
              if ('result' in cell) {
                return cell.result;
              }
              // For other object types, convert to a string to prevent the crash.
              return JSON.stringify(cell);
            }
            // For simple values, return them as-is.
            return cell;
          });
          data.push(rowData);
        });
        setRows(data);
      } catch (err) {
        console.error("Error loading Excel file:", err);
        setError("Failed to load Excel file. Please check the file format or URL.");
      } finally {
        setLoading(false);
      }
    };

    loadExcel();
  }, [fileUrl]);

  if (loading) {
    return <div className="text-center text-gray-500 mt-10">Loading Excel data...</div>;
  }

  if (error) {
    return <div className="text-center text-red-500 mt-10">{error}</div>;
  }

  if (rows.length === 0) {
    return <div className="text-center text-gray-500 mt-10">No data found in the spreadsheet.</div>;
  }

  return (
    <div className="overflow-auto h-full w-full p-2">
      <table className="w-full border-collapse border border-gray-300">
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="border border-gray-300 px-2 py-1 text-sm">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------- File Type Detector ----------------
function getFileType({ url, type, name }) {
  if (type) {
    if (type.includes("pdf")) return "pdf";
    if (type.includes("sheet")) return "excel";
    if (type.includes("spreadsheetml")) return "excel";
    if (type.includes("model")) return "3d";
  }

  if (name?.match(/\.(glb|gltf|obj|stl)$/i) || url.match(/\.(glb|gltf|obj|stl)$/i)) return "3d";
  if (name?.match(/\.pdf$/i) || url.match(/\.pdf$/i)) return "pdf";
  if (name?.match(/\.(xlsx|xls)$/i) || url.match(/\.(xlsx|xls)$/i)) return "excel";

  return "unknown";
}

// ---------------- Modal Component ----------------
export default function FileViewerModal({ isOpen, onClose, fileUrl }) {
  if (!isOpen || !fileUrl) return null;

  const fileType = getFileType(fileUrl);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-5xl h-full max-h-[90vh] p-4 relative rounded-xl shadow-lg flex flex-col">
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-3xl font-bold transition-colors"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>

        <div className="flex-1 w-full h-full overflow-hidden mt-8">
          {fileType === "3d" && <ThreeDViewer fileUrl={fileUrl} />}
          {fileType === "pdf" && <PDFViewer fileUrl={fileUrl} />}
          {fileType === "excel" && <ExcelViewer fileUrl={fileUrl} />}
          {fileType === "unknown" && (
            <p className="text-center text-gray-500 mt-10">Unsupported file type</p>
          )}
        </div>
      </div>
    </div>
  );
}