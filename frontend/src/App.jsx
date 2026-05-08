import { useState, useEffect, useRef } from 'react'
import { Modal } from 'bootstrap'
import { getVideojuegos, createVideojuego, updateVideojuego, deleteVideojuego } from './services/api'
import './App.css'

// ── Helpers ────────────────────────────────────────────────────────────────
const getDifficultyColor = (dificultad) => {
  if (dificultad <= 3) return 'success'
  if (dificultad <= 7) return 'warning'
  return 'danger'
}

const getDifficultyLabel = (dificultad) => {
  if (dificultad <= 3) return 'Fácil'
  if (dificultad <= 7) return 'Moderado'
  return 'Difícil'
}

const INITIAL_FORM = { nombre: '', dificultad: 5, precio: '', categoria: '' }

// ── Componente principal ───────────────────────────────────────────────────
function App() {
  const [videojuegos, setVideojuegos] = useState([])
  const [loading, setLoading] = useState(true)
  const [globalError, setGlobalError] = useState(null)
  const [selectedGame, setSelectedGame] = useState(null)
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })

  // Auto-dismiss del toast después de 3.5 s
  useEffect(() => {
    if (!toast.show) return
    const t = setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3500)
    return () => clearTimeout(t)
  }, [toast.show])

  const showToast = (message, type = 'success') =>
    setToast({ show: true, message, type })

  // Refs para los elementos DOM de los modales
  const addModalEl = useRef(null)
  const editModalEl = useRef(null)
  const deleteModalEl = useRef(null)

  // Instancias de Bootstrap Modal
  const addBsModal = useRef(null)
  const editBsModal = useRef(null)
  const deleteBsModal = useRef(null)

  useEffect(() => {
    addBsModal.current = new Modal(addModalEl.current)
    editBsModal.current = new Modal(editModalEl.current)
    deleteBsModal.current = new Modal(deleteModalEl.current)
    fetchVideojuegos()
  }, [])

  // ── API ──────────────────────────────────────────────────────────────────
  const fetchVideojuegos = async () => {
    setLoading(true)
    try {
      const { data } = await getVideojuegos()
      setVideojuegos(data)
      setGlobalError(null)
    } catch {
      setGlobalError(
        'No se pudo conectar con el servidor. Verifica que el backend esté activo en http://localhost:8000.'
      )
    } finally {
      setLoading(false)
    }
  }

  // ── Validación ───────────────────────────────────────────────────────────
  const validate = (data) => {
    const errs = {}
    if (!data.nombre.trim()) errs.nombre = 'El nombre es obligatorio.'
    const dif = Number(data.dificultad)
    if (!data.dificultad || isNaN(dif) || dif < 1 || dif > 10)
      errs.dificultad = 'Selecciona una dificultad válida (1–10).'
    const precio = Number(data.precio)
    if (data.precio === '' || isNaN(precio) || precio < 0)
      errs.precio = 'El precio debe ser un valor positivo.'
    if (!data.categoria.trim()) errs.categoria = 'La categoría es obligatoria.'
    return errs
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setFormErrors((prev) => ({ ...prev, [name]: undefined, api: undefined }))
  }

  // ── AGREGAR ──────────────────────────────────────────────────────────────
  const openAdd = () => {
    setFormData(INITIAL_FORM)
    setFormErrors({})
    addBsModal.current.show()
  }

  const submitAdd = async (e) => {
    e.preventDefault()
    const errs = validate(formData)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    setSubmitting(true)
    try {
      await createVideojuego({
        ...formData,
        dificultad: Number(formData.dificultad),
        precio: Number(formData.precio),
      })
      await fetchVideojuegos()
      addBsModal.current.hide()
      showToast(`"${formData.nombre}" fue registrado correctamente.`, 'success')
    } catch (err) {
      const apiMsg =
        err.response?.data && typeof err.response.data === 'object'
          ? Object.values(err.response.data).flat().join(' ')
          : 'Error al registrar el videojuego. Intenta de nuevo.'
      setFormErrors({ api: apiMsg })
    } finally {
      setSubmitting(false)
    }
  }

  // ── EDITAR ───────────────────────────────────────────────────────────────
  const openEdit = (game) => {
    setSelectedGame(game)
    setFormData({
      nombre: game.nombre,
      dificultad: game.dificultad,
      precio: game.precio,
      categoria: game.categoria,
    })
    setFormErrors({})
    editBsModal.current.show()
  }

  const submitEdit = async (e) => {
    e.preventDefault()
    const errs = validate(formData)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    setSubmitting(true)
    try {
      await updateVideojuego(selectedGame.id, {
        ...formData,
        dificultad: Number(formData.dificultad),
        precio: Number(formData.precio),
      })
      await fetchVideojuegos()
      editBsModal.current.hide()
      showToast(`"${formData.nombre}" fue actualizado correctamente.`, 'warning')
    } catch (err) {
      const apiMsg =
        err.response?.data && typeof err.response.data === 'object'
          ? Object.values(err.response.data).flat().join(' ')
          : 'Error al actualizar el videojuego. Intenta de nuevo.'
      setFormErrors({ api: apiMsg })
    } finally {
      setSubmitting(false)
    }
  }

  // ── ELIMINAR ─────────────────────────────────────────────────────────────
  const openDelete = (game) => {
    setSelectedGame(game)
    deleteBsModal.current.show()
  }

  const confirmDelete = async () => {
    setSubmitting(true)
    try {
      const nombre = selectedGame.nombre
      await deleteVideojuego(selectedGame.id)
      await fetchVideojuegos()
      deleteBsModal.current.hide()
      showToast(`"${nombre}" fue eliminado del catálogo.`, 'danger')
    } catch {
      setGlobalError('Error al eliminar el videojuego. Intenta de nuevo.')
      deleteBsModal.current.hide()
    } finally {
      setSubmitting(false)
    }
  }

  // ── Formulario compartido (agregar / editar) ──────────────────────────────
  const renderForm = (onSubmit, submitLabel, submitIcon) => (
    <form onSubmit={onSubmit} noValidate>
      <div className="modal-body">

        {/* Error de API */}
        {formErrors.api && (
          <div className="alert alert-danger py-2 mb-3">
            <i className="bi bi-exclamation-circle me-2"></i>
            {formErrors.api}
          </div>
        )}

        {/* Nombre */}
        <div className="mb-3">
          <label className="form-label fw-semibold">
            <i className="bi bi-controller me-1 text-secondary"></i>Nombre
          </label>
          <input
            type="text"
            className={`form-control ${formErrors.nombre ? 'is-invalid' : ''}`}
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Ej. The Legend of Zelda"
            maxLength={200}
          />
          {formErrors.nombre && <div className="invalid-feedback">{formErrors.nombre}</div>}
        </div>

        {/* Dificultad */}
        <div className="mb-3">
          <label className="form-label fw-semibold">
            <i className="bi bi-bar-chart-fill me-1 text-secondary"></i>Dificultad
          </label>
          <select
            className={`form-select ${formErrors.dificultad ? 'is-invalid' : ''}`}
            name="dificultad"
            value={formData.dificultad}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>
                {n} — {getDifficultyLabel(n)}
              </option>
            ))}
          </select>
          {formErrors.dificultad && (
            <div className="invalid-feedback">{formErrors.dificultad}</div>
          )}
          {/* Vista previa del badge */}
          <div className="mt-2">
            <span
              className={`badge bg-${getDifficultyColor(Number(formData.dificultad))} badge-difficulty`}
            >
              {formData.dificultad} / 10
            </span>
            <small className="text-muted ms-2">
              {getDifficultyLabel(Number(formData.dificultad))}
            </small>
          </div>
        </div>

        {/* Precio */}
        <div className="mb-3">
          <label className="form-label fw-semibold">
            <i className="bi bi-tag-fill me-1 text-secondary"></i>Precio (MXN)
          </label>
          <div className={`input-group ${formErrors.precio ? 'has-validation' : ''}`}>
            <span className="input-group-text">$</span>
            <input
              type="number"
              className={`form-control ${formErrors.precio ? 'is-invalid' : ''}`}
              name="precio"
              value={formData.precio}
              onChange={handleChange}
              placeholder="0.00"
              min="0"
              step="0.01"
            />
            {formErrors.precio && (
              <div className="invalid-feedback">{formErrors.precio}</div>
            )}
          </div>
        </div>

        {/* Categoría */}
        <div className="mb-1">
          <label className="form-label fw-semibold">
            <i className="bi bi-grid-fill me-1 text-secondary"></i>Categoría
          </label>
          <input
            type="text"
            className={`form-control ${formErrors.categoria ? 'is-invalid' : ''}`}
            name="categoria"
            value={formData.categoria}
            onChange={handleChange}
            placeholder="Ej. RPG, Acción, Aventura"
            maxLength={100}
          />
          {formErrors.categoria && (
            <div className="invalid-feedback">{formErrors.categoria}</div>
          )}
        </div>
      </div>

      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
          <i className="bi bi-x-lg me-2"></i>Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Guardando...
            </>
          ) : (
            <>
              <i className={`bi ${submitIcon} me-2`}></i>
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  )

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Toast de notificaciones ──────────────────────────────────── */}
      <div
        className="position-fixed top-0 end-0 p-3"
        style={{ zIndex: 1100 }}
        aria-live="polite"
        aria-atomic="true"
      >
        <div
          className={`toast align-items-center text-white border-0 bg-${toast.type}${
            toast.type === 'warning' ? ' text-dark' : ''
          } ${toast.show ? 'show' : ''}`}
          role="alert"
        >
          <div className="d-flex">
            <div className="toast-body d-flex align-items-center gap-2">
              {toast.type === 'success' && <i className="bi bi-check-circle-fill fs-5"></i>}
              {toast.type === 'warning' && <i className="bi bi-pencil-fill fs-5"></i>}
              {toast.type === 'danger'  && <i className="bi bi-trash3-fill fs-5"></i>}
              {toast.message}
            </div>
            <button
              type="button"
              className={`btn-close me-2 m-auto${toast.type === 'warning' ? '' : ' btn-close-white'}`}
              onClick={() => setToast((prev) => ({ ...prev, show: false }))}
              aria-label="Cerrar"
            ></button>
          </div>
        </div>
      </div>

      {/* ── Navbar ─────────────────────────────────────────────────────── */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
        <div className="container">
          <span className="navbar-brand fs-5">
            <i className="bi bi-joystick me-2"></i>
            Steam
          </span>
          <span className="text-white-50 small d-none d-sm-block">
            Steam de temu
          </span>
        </div>
      </nav>

      {/* ── Contenido principal ─────────────────────────────────────────── */}
      <main className="container py-4">

        {/* Encabezado de página */}
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center mb-4 gap-3">
          <div>
            <h4 className="mb-0 fw-bold">Catálogo de Videojuegos</h4>
            <p className="text-muted mb-0 small">Registra, edita y elimina videojuegos del sistema</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <i className="bi bi-plus-lg me-2"></i>Nuevo Videojuego
          </button>
        </div>

        {/* Alerta global de error */}
        {globalError && (
          <div className="alert alert-danger d-flex align-items-center alert-dismissible mb-4" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2 fs-5 flex-shrink-0"></i>
            <span>{globalError}</span>
            <button
              type="button"
              className="btn-close"
              onClick={() => setGlobalError(null)}
            ></button>
          </div>
        )}

        {/* Tarjeta con la tabla */}
        <div className="card shadow-sm border-0">
          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary mb-3" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </div>
                <p className="text-muted mb-0">Cargando videojuegos...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-dark">
                    <tr>
                      <th scope="col" style={{ width: '50px' }}>#</th>
                      <th scope="col">Nombre</th>
                      <th scope="col">Dificultad</th>
                      <th scope="col">Precio</th>
                      <th scope="col">Categoría</th>
                      <th scope="col" className="text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {videojuegos.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-5 text-muted">
                          <i className="bi bi-joystick empty-state-icon d-block mb-3"></i>
                          <span className="d-block mb-3">No hay videojuegos registrados aún.</span>
                          <button className="btn btn-sm btn-outline-primary" onClick={openAdd}>
                            <i className="bi bi-plus-lg me-1"></i>Agregar el primero
                          </button>
                        </td>
                      </tr>
                    ) : (
                      videojuegos.map((game, index) => {
                        const color = getDifficultyColor(game.dificultad)
                        return (
                          <tr key={game.id}>
                            <td className="text-muted">{index + 1}</td>
                            <td className="fw-semibold">{game.nombre}</td>
                            <td>
                              <span className={`badge bg-${color} badge-difficulty`}>
                                {game.dificultad} / 10
                              </span>
                            </td>
                            <td>
                              {Number(game.precio).toLocaleString('es-MX', {
                                style: 'currency',
                                currency: 'MXN',
                              })}
                            </td>
                            <td>
                              <span className="badge bg-info text-dark">
                                <i className="bi bi-tag me-1"></i>
                                {game.categoria}
                              </span>
                            </td>
                            <td className="text-center">
                              <button
                                className="btn btn-sm btn-outline-warning btn-action me-2"
                                onClick={() => openEdit(game)}
                                title="Editar videojuego"
                              >
                                <i className="bi bi-pencil-fill"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger btn-action"
                                onClick={() => openDelete(game)}
                                title="Eliminar videojuego"
                              >
                                <i className="bi bi-trash3-fill"></i>
                              </button>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pie de tabla */}
          {!loading && videojuegos.length > 0 && (
            <div className="card-footer bg-light text-muted small text-end py-2">
              <i className="bi bi-collection me-1"></i>
              {videojuegos.length} videojuego{videojuegos.length !== 1 ? 's' : ''} registrado{videojuegos.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      </main>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL — AGREGAR                                                     */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <div
        className="modal fade"
        ref={addModalEl}
        tabIndex="-1"
        aria-labelledby="addModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title" id="addModalLabel">
                <i className="bi bi-plus-circle-fill me-2"></i>Nuevo Videojuego
              </h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
                aria-label="Cerrar"
              ></button>
            </div>
            {renderForm(submitAdd, 'Registrar', 'bi-floppy-fill')}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL — EDITAR                                                      */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <div
        className="modal fade"
        ref={editModalEl}
        tabIndex="-1"
        aria-labelledby="editModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header bg-warning text-dark">
              <h5 className="modal-title" id="editModalLabel">
                <i className="bi bi-pencil-square me-2"></i>Editar Videojuego
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Cerrar"
              ></button>
            </div>
            {renderForm(submitEdit, 'Guardar Cambios', 'bi-check-circle-fill')}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* MODAL — ELIMINAR                                                    */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <div
        className="modal fade"
        ref={deleteModalEl}
        tabIndex="-1"
        aria-labelledby="deleteModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header bg-danger text-white">
              <h5 className="modal-title" id="deleteModalLabel">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>Confirmar Eliminación
              </h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
                aria-label="Cerrar"
              ></button>
            </div>

            <div className="modal-body text-center py-4">
              <i className="bi bi-trash3-fill text-danger delete-icon d-block mb-3"></i>
              <p className="mb-1 text-muted">¿Estás seguro de que deseas eliminar:</p>
              <p className="fw-bold fs-5 mb-1">{selectedGame?.nombre}</p>
              <p className="text-muted small">Esta acción no se puede deshacer.</p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                <i className="bi bi-x-lg me-2"></i>Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={confirmDelete}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Eliminando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-trash3-fill me-2"></i>Sí, eliminar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
