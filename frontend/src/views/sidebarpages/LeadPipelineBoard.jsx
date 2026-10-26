import React, { useState, useEffect, useContext, useRef } from 'react'
import { Card, Button, Badge, Form, Modal, Spinner, Dropdown } from 'react-bootstrap'
import {
  FiColumns,
  FiArrowRight,
  FiUser,
  FiPhone,
  FiClock,
  FiCheckCircle,
  FiRefreshCw,
  FiPlus,
  FiMoreVertical,
  FiLayers,
  FiAlertCircle,
} from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import apiClient from '../../api/axiosClient'
import { AuthContext } from '../../AuthContext'
import '../sidebarCSS/comStyle.css'

gsap.registerPlugin(useGSAP)

const LeadPipelineBoard = () => {
  const { userData } = useContext(AuthContext)
  const navigate = useNavigate()
  const boardRef = useRef(null)

  const [loading, setLoading] = useState(true)
  const [pipelines, setPipelines] = useState([])
  const [activePipeline, setActivePipeline] = useState(null)
  const [stages, setStages] = useState([])
  const [stageLeads, setStageLeads] = useState({}) // { [stageId]: Lead[] }
  const [loadingStage, setLoadingStage] = useState({})

  // Transfer modal state
  const [transferModal, setTransferModal] = useState({
    show: false,
    lead: null,
    targetStageId: '',
    assignToId: '',
    remark: '',
    submitting: false,
  })
  const [staffDropdown, setStaffDropdown] = useState([])

  // Fetch all tenant pipelines
  const fetchPipelines = async () => {
    try {
      setLoading(true)
      const res = await apiClient.get('/pipeline/list')
      const pipeList = res?.data?.data || []
      setPipelines(pipeList)

      if (pipeList.length > 0) {
        const defaultPipe = pipeList.find((p) => p.isDefault) || pipeList[0]
        setActivePipeline(defaultPipe)
        setStages(defaultPipe.stages || [])
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load pipeline stages')
    } finally {
      setLoading(false)
    }
  }

  // Fetch leads for all stages in active pipeline
  const fetchAllStageLeads = async (currentStages) => {
    if (!currentStages || currentStages.length === 0) return

    const leadsMap = {}
    await Promise.all(
      currentStages.map(async (stg) => {
        try {
          setLoadingStage((prev) => ({ ...prev, [stg._id]: true }))
          const res = await apiClient.get('/lead/get-leads', {
            params: {
              stageId: stg._id,
              limit: 50,
            },
          })
          leadsMap[stg._id] = res?.data?.data || []
        } catch (err) {
          leadsMap[stg._id] = []
        } finally {
          setLoadingStage((prev) => ({ ...prev, [stg._id]: false }))
        }
      })
    )
    setStageLeads(leadsMap)
  }

  // Fetch staff dropdown for assignment
  const fetchStaff = async () => {
    try {
      const res = await apiClient.get('/user/get-user-dropdown')
      setStaffDropdown(res?.data?.data || [])
    } catch (err) {
      setStaffDropdown([])
    }
  }

  useEffect(() => {
    fetchPipelines()
    fetchStaff()
  }, [])

  useEffect(() => {
    if (activePipeline && stages.length > 0) {
      fetchAllStageLeads(stages)
    }
  }, [activePipeline, stages])

  // GSAP animation when stages/cards load
  useGSAP(
    () => {
      if (loading) return
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (prefersReduced) return

      gsap.fromTo(
        '.pipeline-col',
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'power2.out' }
      )
    },
    { scope: boardRef, dependencies: [loading, stages] }
  )

  const handlePipelineChange = (pipelineId) => {
    const selected = pipelines.find((p) => p._id === pipelineId)
    if (selected) {
      setActivePipeline(selected)
      setStages(selected.stages || [])
    }
  }

  // Open transfer modal for a lead
  const openTransferModal = (lead, preferredTargetStageId = null) => {
    const defaultNext =
      preferredTargetStageId ||
      stages.find((s) => s._id !== lead?.stageId?._id && s._id !== lead?.stageId)?._id ||
      ''
    setTransferModal({
      show: true,
      lead,
      targetStageId: defaultNext,
      assignToId: lead?.assignedTo?._id || lead?.assignedTo || '',
      remark: '',
      submitting: false,
    })
  }

  // Submit stage transfer
  const handleTransferSubmit = async () => {
    if (!transferModal.targetStageId) {
      toast.error('Please select a target stage')
      return
    }

    try {
      setTransferModal((prev) => ({ ...prev, submitting: true }))
      const payload = {
        leadIds: [transferModal.lead._id],
        targetStageId: transferModal.targetStageId,
        assignToId: transferModal.assignToId || undefined,
        remark: transferModal.remark || undefined,
      }

      const res = await apiClient.post('/lead/transfer', payload)
      toast.success(res?.data?.message || 'Lead moved successfully!')

      setTransferModal({
        show: false,
        lead: null,
        targetStageId: '',
        assignToId: '',
        remark: '',
        submitting: false,
      })

      // Refresh board data
      if (stages.length > 0) {
        fetchAllStageLeads(stages)
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to move lead')
      setTransferModal((prev) => ({ ...prev, submitting: false }))
    }
  }

  const getCategoryBadge = (category) => {
    switch (category) {
      case 'won':
        return <Badge bg="success">Won</Badge>
      case 'lost':
        return <Badge bg="danger">Lost</Badge>
      case 'in_progress':
        return <Badge bg="info">In Progress</Badge>
      default:
        return <Badge bg="secondary">Open</Badge>
    }
  }

  return (
    <div ref={boardRef} className="pipeline-board-wrapper mt-3">
      {/* Top Controls Bar */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 p-3 bg-white rounded-3 shadow-sm border">
        <div className="d-flex align-items-center gap-3">
          <div className="p-2 rounded-2 bg-primary bg-opacity-10 text-primary">
            <FiColumns size={20} />
          </div>
          <div>
            <h5 className="mb-0 fw-bold">Pipeline Stage Board</h5>
            <small className="text-muted">
              Visual workflow & stage progression for deals and inquiries
            </small>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          {pipelines.length > 1 && (
            <Form.Select
              size="sm"
              style={{ width: '220px' }}
              value={activePipeline?._id || ''}
              onChange={(e) => handlePipelineChange(e.target.value)}
            >
              {pipelines.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} {p.isDefault ? '(Default)' : ''}
                </option>
              ))}
            </Form.Select>
          )}

          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => fetchAllStageLeads(stages)}
            title="Refresh stages"
          >
            <FiRefreshCw size={14} className="me-1" /> Refresh
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/add-lead')}
            className="d-flex align-items-center gap-1"
          >
            <FiPlus size={16} /> Add Lead
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 text-muted small">Loading pipeline stages & active deals...</p>
        </div>
      ) : stages.length === 0 ? (
        <Card className="text-center py-5 border-dashed">
          <Card.Body>
            <FiAlertCircle size={36} className="text-warning mb-3" />
            <h5>No Stages Configured in Pipeline</h5>
            <p className="text-muted small">
              This pipeline currently has no workflow stages. Add stages in settings or choose
              another pipeline.
            </p>
          </Card.Body>
        </Card>
      ) : (
        /* Horizontal Kanban Columns Container */
        <div
          className="pipeline-columns-scroll d-flex gap-3 pb-3"
          style={{
            overflowX: 'auto',
            minHeight: '600px',
            alignItems: 'flex-start',
          }}
        >
          {stages.map((stage, idx) => {
            const leads = stageLeads[stage._id] || []
            const isLoadingCurrent = loadingStage[stage._id]
            const bgColor = stage.color?.bg || '#F3F4F6'
            const textColor = stage.color?.tx || '#1F2937'

            return (
              <div
                key={stage._id}
                className="pipeline-col flex-shrink-0"
                style={{
                  width: '320px',
                  backgroundColor: '#F9FAFB',
                  borderRadius: '12px',
                  border: '1px solid #E5E7EB',
                  display: 'flex',
                  flexDirection: 'column',
                  maxHeight: 'calc(100vh - 220px)',
                }}
              >
                {/* Column Header */}
                <div
                  className="p-3 border-bottom d-flex align-items-center justify-content-between rounded-top"
                  style={{
                    backgroundColor: bgColor,
                    color: textColor,
                    borderBottom: '2px solid rgba(0,0,0,0.05)',
                  }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: textColor,
                        display: 'inline-block',
                      }}
                    />
                    <strong className="fs-6" style={{ color: textColor }}>
                      {stage.name}
                    </strong>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <Badge
                      pill
                      bg="light"
                      text="dark"
                      className="border"
                      style={{ fontSize: '12px' }}
                    >
                      {leads.length}
                    </Badge>
                    {getCategoryBadge(stage.category)}
                  </div>
                </div>

                {/* Cards Container */}
                <div
                  className="p-2"
                  style={{
                    overflowY: 'auto',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {isLoadingCurrent ? (
                    <div className="text-center py-4">
                      <Spinner animation="border" size="sm" variant="secondary" />
                    </div>
                  ) : leads.length === 0 ? (
                    <div
                      className="text-center py-4 text-muted border-dashed rounded-3"
                      style={{ backgroundColor: '#ffffff' }}
                    >
                      <small>No leads in this stage</small>
                    </div>
                  ) : (
                    leads.map((lead) => (
                      <Card
                        key={lead._id}
                        className="shadow-sm border-0 rounded-3 lead-deal-card"
                        style={{
                          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)'
                          e.currentTarget.style.boxShadow = '0 6px 14px rgba(0,0,0,0.08)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)'
                          e.currentTarget.style.boxShadow = ''
                        }}
                      >
                        <Card.Body className="p-3">
                          {/* Top Row: Lead No & Actions */}
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <span className="badge bg-light text-secondary border font-monospace small">
                              {lead.leadNo || 'LEAD'}
                            </span>

                            <Dropdown align="end">
                              <Dropdown.Toggle
                                variant="link"
                                className="p-0 text-muted text-decoration-none shadow-none"
                              >
                                <FiMoreVertical size={16} />
                              </Dropdown.Toggle>
                              <Dropdown.Menu>
                                <Dropdown.Item
                                  onClick={() =>
                                    navigate('/lead-tab', { state: { user: lead, comeFrom: 'allLead' } })
                                  }
                                >
                                  View / Edit Details
                                </Dropdown.Item>
                                <Dropdown.Divider />
                                <Dropdown.Header>Move to Stage</Dropdown.Header>
                                {stages
                                  .filter((s) => s._id !== stage._id)
                                  .map((stg) => (
                                    <Dropdown.Item
                                      key={stg._id}
                                      onClick={() => openTransferModal(lead, stg._id)}
                                    >
                                      → {stg.name}
                                    </Dropdown.Item>
                                  ))}
                              </Dropdown.Menu>
                            </Dropdown>
                          </div>

                          {/* Contact Info */}
                          <h6
                            className="fw-bold mb-1 text-dark"
                            onClick={() =>
                              navigate('/lead-tab', { state: { user: lead, comeFrom: 'allLead' } })
                            }
                          >
                            {lead.fullName || 'Untitled Lead'}
                          </h6>

                          {lead.businessName && (
                            <div className="text-muted small mb-2 text-truncate">
                              🏢 {lead.businessName}
                            </div>
                          )}

                          {lead.serviceRequirement && (
                            <div
                              className="p-2 mb-2 rounded bg-light text-muted small text-truncate"
                              title={lead.serviceRequirement}
                            >
                              {lead.serviceRequirement}
                            </div>
                          )}

                          {/* Phone / Assignee row */}
                          <div className="d-flex align-items-center justify-content-between text-muted small pt-2 border-top">
                            <div className="d-flex align-items-center gap-1">
                              <FiPhone size={12} />
                              <span>{lead.mobileNo || '-'}</span>
                            </div>

                            <div
                              className="d-flex align-items-center gap-1"
                              title={`Assigned to: ${lead.assignedTo?.fullName || lead.assignedToTelecaller?.fullName || lead.assignedToBDE?.fullName || 'Unassigned'}`}
                            >
                              <FiUser size={12} />
                              <span className="text-truncate" style={{ maxWidth: '90px' }}>
                                {lead.assignedTo?.fullName ||
                                  lead.assignedToTelecaller?.fullName ||
                                  lead.assignedToBDE?.fullName ||
                                  'Unassigned'}
                              </span>
                            </div>
                          </div>

                          {/* Quick Move Next Button */}
                          {idx < stages.length - 1 && (
                            <div className="mt-2 pt-2 border-top">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                className="w-100 py-1 d-flex align-items-center justify-content-center gap-1"
                                style={{ fontSize: '11px' }}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openTransferModal(lead, stages[idx + 1]._id)
                                }}
                              >
                                Advance to {stages[idx + 1].name}{' '}
                                <FiArrowRight size={12} />
                              </Button>
                            </div>
                          )}
                        </Card.Body>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Transfer / Move Stage Modal */}
      <Modal
        show={transferModal.show}
        onHide={() =>
          !transferModal.submitting &&
          setTransferModal((prev) => ({ ...prev, show: false }))
        }
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-bold">
            Move Lead to Pipeline Stage
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3 p-2 rounded bg-light border">
            <div className="small text-muted">Selected Lead:</div>
            <strong className="text-dark">
              {transferModal.lead?.fullName} ({transferModal.lead?.leadNo})
            </strong>
          </div>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Target Stage *</Form.Label>
            <Form.Select
              value={transferModal.targetStageId}
              onChange={(e) =>
                setTransferModal((prev) => ({ ...prev, targetStageId: e.target.value }))
              }
            >
              {stages.map((stg) => (
                <option key={stg._id} value={stg._id}>
                  {stg.name} ({stg.category})
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Assign Staff (Optional)</Form.Label>
            <Form.Select
              value={transferModal.assignToId}
              onChange={(e) =>
                setTransferModal((prev) => ({ ...prev, assignToId: e.target.value }))
              }
            >
              <option value="">Keep current assignee</option>
              {staffDropdown.map((st) => (
                <option key={st._id} value={st._id}>
                  {st.fullName} ({st.roleId?.roleName || 'Staff'})
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label className="small fw-semibold">Transition Remark / Note</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              placeholder="e.g. Qualified on phone call; proposal document sent."
              value={transferModal.remark}
              onChange={(e) =>
                setTransferModal((prev) => ({ ...prev, remark: e.target.value }))
              }
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="light"
            size="sm"
            disabled={transferModal.submitting}
            onClick={() => setTransferModal((prev) => ({ ...prev, show: false }))}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={transferModal.submitting}
            onClick={handleTransferSubmit}
          >
            {transferModal.submitting ? (
              <Spinner animation="border" size="sm" className="me-1" />
            ) : (
              <FiCheckCircle size={14} className="me-1" />
            )}
            Confirm Move
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default LeadPipelineBoard
