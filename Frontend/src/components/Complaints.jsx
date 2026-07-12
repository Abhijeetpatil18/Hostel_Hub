import { useEffect, useRef, useState } from "react";
import { toast, Bounce } from "react-toastify";
import { AiFillDelete } from "react-icons/ai";
import api from "../lib/api";
import { useAuth } from "../auth/AuthContext";

function Complaints() {
  const { user } = useAuth();
  const isWarden = user?.role === "warden";
  const [complaints, setComplaints] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ studentID: "", description: "" });
  const [openMenuId, setOpenMenuId] = useState(null);
  const rootRef = useRef(null);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const fetchComplaints = async () => {
    try {
      const { data } = await api.get("/complaints");
      setComplaints(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpenMenuId(null);
    const onDocClick = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpenMenuId(null);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDocClick);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDocClick);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/complaints", form);
      close();
      setForm({ studentID: "", description: "" });
      await fetchComplaints();
      toast.success("Complaint Registered", {
        position: "top-center",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "light",
        transition: Bounce,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteComplaint = async (complaintId) => {
    try {
      const { data } = await api.delete(`/complaints/${complaintId}`);
      if (data.success) {
        toast.success("Deleted successfully", {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "light",
          transition: Bounce,
        });
        await fetchComplaints();
      }
    } catch (error) {
      toast.error("Failed to delete", {
        position: "top-center",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        theme: "light",
        transition: Bounce,
      });
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/complaints/${id}`, {
        status: newStatus,
      });
      setOpenMenuId(null);
      await fetchComplaints();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div ref={rootRef}>
      <div>
        <div className="row w-250">
          <div className="col-10 text-center text-2xl text-slate-950 font-serif rounded-2xl bg-orange-50">
            Complaints
          </div>
          <div className="col-2 ">
            {!isWarden && (
              <button
                type="button"
                className="btn btn-success rounded-2xl"
                onClick={open}
              >
                Add new
              </button>
            )}
          </div>
        </div>
      </div>
      <hr />

      <div className="grid gap-4 sm:grid-cols-2 ">
        {complaints.map(
          ({ complaint_id, student_name, description, status }) => (
            <article
              key={complaint_id}
              className="bg-yellow-100 border border-slate-200 rounded-xl p-2 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <span
                  className={
                    "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium " +
                    (status === "Open"
                      ? "bg-emerald-50 text-red-700 border border-emerald-200"
                      : status === "In Progress"
                        ? "bg-amber-50 text-red-700 border border-amber-200"
                        : status === "Resolved"
                          ? "bg-sky-50 text-blue-700 border border-sky-200"
                          : "bg-slate-50 text-black border border-slate-200")
                  }
                >
                  <span
                    className={
                      "h-1.5 w-1.5 rounded-full " +
                      (status === "Resolved"
                        ? "bg-blue-500"
                        : status === "In Progress"
                          ? "bg-amber-500"
                          : status === "Open"
                            ? "bg-red-500"
                            : "bg-slate-400")
                    }
                  />
                  {status}
                </span>
              </div>

              <div className="mt-3 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-black text-lg">Student Name:</span>
                  <span className="text-black text-lg font-bold">
                    {student_name}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-black line-clamp-3 text-xl">
                Description : {description}
              </p>

              <div className="mt-4 flex items-center justify-between">
                {isWarden && (
                  <div className="relative flex items-center gap-3">
                    <button
                      type="button"
                      className="px-3 py-1.5 text-sm rounded-lg bg-slate-900 text-white hover:bg-slate-800 inline-flex items-center gap-1"
                      aria-haspopup="menu"
                      aria-expanded={openMenuId === complaint_id}
                      aria-controls={`update-menu-${complaint_id}`}
                      onClick={() =>
                        setOpenMenuId((prev) =>
                          prev === complaint_id ? null : complaint_id,
                        )
                      }
                    >
                      Update
                    </button>
                    <AiFillDelete
                      onClick={() => deleteComplaint(complaint_id)}
                      className="size-5 right-0"
                    />
                    {openMenuId === complaint_id && (
                      <div
                        id={`update-menu-${complaint_id}`}
                        role="menu"
                        className="absolute right-0 mt-2 w-44 rounded-md border border-slate-200 bg-white shadow-lg"
                      >
                        <button
                          role="menuitem"
                          className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50"
                          onClick={() =>
                            handleUpdateStatus(complaint_id, "Resolved")
                          }
                        >
                          Resolved
                        </button>
                        <button
                          role="menuitem"
                          className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50"
                          onClick={() =>
                            handleUpdateStatus(complaint_id, "In Progress")
                          }
                        >
                          In Progress
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          ),
        )}
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-complaint-title"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 1050,
          }}
          onClick={close}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 10,
              width: "100%",
              maxWidth: 520,
              padding: 20,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3 id="add-complaint-title" style={{ margin: 0 }}>
                Add Complaint
              </h3>
              <button
                onClick={close}
                aria-label="Close"
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: 20,
                  cursor: "pointer",
                }}
              >
                x
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              style={{ display: "grid", gap: 12, marginTop: 12 }}
            >
              <label style={{ display: "grid", gap: 6 }}>
                <span>studentID</span>
                <input
                  name="studentID"
                  value={form.studentID}
                  onChange={handleChange}
                  required
                  className="form-control"
                />
              </label>

              <label style={{ display: "grid", gap: 6 }}>
                <span>Description</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  required
                  className="form-control"
                />
              </label>

              <div
                style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}
              >
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={close}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-success">
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Complaints;
