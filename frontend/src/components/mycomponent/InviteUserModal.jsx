import React, { useState, useEffect } from 'react'
import { Modal, Form, Button, Alert } from 'react-bootstrap'
import { Mail, User, Shield, Building2, Copy, Check, Sparkles } from 'lucide-react'
import Select from 'react-select'
import toast from 'react-hot-toast'
import apiClient from '../../api/axiosClient'

const InviteUserModal = ({ show, onHide, onInvited }) => {
  const [formData, setFormData] = useState({
    email: '',
    fullName: '',
    roleId: '',
    departmentId: '',
    branchId: '',
  })

  const [roles, setRoles] = useState([])
  const [departments, setDepartments] = useState([])
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(false)

  const [inviteResult, setInviteResult] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!show) {
      setInviteResult(null)
      setCopied(false)
      return
    }

    const loadOptions = async () => {
      try {
        const [rolesRes, deptRes, branchRes] = await Promise.allSettled([
          apiClient.get('/user/get-role-list'),
          apiClient.get('/department/list'),
          apiClient.get('/branch/get-branch-list'),
        ])

        if (rolesRes.status === 'fulfilled' && rolesRes.value?.data?.data) {
          setRoles(rolesRes.value.data.data)
        }
        if (deptRes.status === 'fulfilled' && deptRes.value?.data?.data) {
          setDepartments(deptRes.value.data.data)
        }
        if (branchRes.status === 'fulfilled' && branchRes.value?.data?.data) {
          setBranches(branchRes.value.data.data)
        }
      } catch (err) {
        console.error('Failed to load invitation options:', err)
      }
    }

    loadOptions()
  }, [show])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.email.trim() || !formData.fullName.trim() || !formData.roleId) {
      toast.error('Email, Full Name, and Role are required.')
      return
    }

    setLoading(true)
    try {
      const res = await apiClient.post('/invitation/send', {
        email: formData.email.trim(),
        fullName: formData.fullName.trim(),
        roleId: formData.roleId,
        departmentId: formData.departmentId || undefined,
        branchId: formData.branchId || undefined,
      })

      if (res.data?.success) {
        toast.success(`Invitation created for ${formData.email}!`)
        setInviteResult(res.data)
        if (onInvited) onInvited()
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send invitation.')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (link) => {
    navigator.clipboard.writeText(link)
    setCopied(true)
    toast.success('Invitation link copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const resetAndClose = () => {
    setFormData({ email: '', fullName: '', roleId: '', departmentId: '', branchId: '' })
    setInviteResult(null)
    onHide()
  }

  return (
    <Modal show={show} onHide={resetAndClose} centered backdrop="static">
      <Modal.Header closeButton style={{ background: '#1A1F36', color: '#FFFFFF', borderBottom: 'none' }}>
        <Modal.Title style={{ fontSize: '17px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} style={{ color: '#FCD34D' }} />
          Invite Team Member
        </Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ padding: '24px' }}>
        {inviteResult ? (
          <div>
            <div
              style={{
                background: '#ECFDF5',
                border: '1px solid #A7F3D0',
                borderRadius: '10px',
                padding: '16px',
                marginBottom: '18px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontWeight: 600, color: '#065F46', fontSize: '15px', marginBottom: '4px' }}>
                Invitation Dispatched Successfully!
              </div>
              <p style={{ fontSize: '13px', color: '#047857', margin: 0 }}>
                An invitation email was sent to <strong>{inviteResult.invitation?.email}</strong>.
              </p>
            </div>

            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '6px' }}>
              Direct Workspace Setup Link
            </label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              <input
                type="text"
                readOnly
                value={inviteResult.inviteLink}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  background: '#F8FAFC',
                  fontSize: '12.5px',
                  color: '#334155',
                }}
              />
              <Button
                variant={copied ? 'success' : 'outline-primary'}
                size="sm"
                onClick={() => copyToClipboard(inviteResult.inviteLink)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>

            <Button
              variant="primary"
              className="w-100"
              style={{ background: '#1A1F36', borderColor: '#1A1F36' }}
              onClick={resetAndClose}
            >
              Done
            </Button>
          </div>
        ) : (
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>
                Full Name <span style={{ color: '#EF4444' }}>*</span>
              </Form.Label>
              <Form.Control
                type="text"
                required
                placeholder="e.g. Sarah Jenkins"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                style={{ fontSize: '13.5px' }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>
                Email Address <span style={{ color: '#EF4444' }}>*</span>
              </Form.Label>
              <Form.Control
                type="email"
                required
                placeholder="colleague@company.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{ fontSize: '13.5px' }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>
                Assigned Role <span style={{ color: '#EF4444' }}>*</span>
              </Form.Label>
              <Select
                options={roles.map((r) => ({ label: r.roleName, value: r._id }))}
                value={roles.map((r) => ({ label: r.roleName, value: r._id })).find((o) => o.value === formData.roleId) || null}
                onChange={(opt) => setFormData({ ...formData, roleId: opt ? opt.value : '' })}
                placeholder="Select workspace role..."
                isClearable
                isSearchable
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>
                Department (Optional)
              </Form.Label>
              <Select
                options={departments.map((d) => ({ label: d.departmentName, value: d._id }))}
                value={departments.map((d) => ({ label: d.departmentName, value: d._id })).find((o) => o.value === formData.departmentId) || null}
                onChange={(opt) => setFormData({ ...formData, departmentId: opt ? opt.value : '' })}
                placeholder="Select department..."
                isClearable
                isSearchable
              />
            </Form.Group>

            {branches.length > 0 && (
              <Form.Group className="mb-4">
                <Form.Label style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>
                  Branch (Optional)
                </Form.Label>
                <Select
                  options={branches.map((b) => ({ label: b.branchName, value: b._id }))}
                  value={branches.map((b) => ({ label: b.branchName, value: b._id })).find((o) => o.value === formData.branchId) || null}
                  onChange={(opt) => setFormData({ ...formData, branchId: opt ? opt.value : '' })}
                  placeholder="Select branch..."
                  isClearable
                  isSearchable
                />
              </Form.Group>
            )}

            <div className="d-flex justify-content-end gap-2 mt-4">
              <Button variant="light" onClick={resetAndClose} disabled={loading} style={{ border: '1px solid #CBD5E1' }}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                style={{
                  background: 'var(--primary-color, #0E3B31)',
                  borderColor: 'var(--primary-color, #0E3B31)',
                  padding: '8px 20px',
                  fontWeight: 600,
                }}
              >
                {loading ? 'Sending Invite...' : 'Send Invitation'}
              </Button>
            </div>
          </Form>
        )}
      </Modal.Body>
    </Modal>
  )
}

export default InviteUserModal
