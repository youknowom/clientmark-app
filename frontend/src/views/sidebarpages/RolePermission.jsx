import React, { useState, useEffect, useContext } from 'react'
import { Container, Card, Form, Row, Col, Button, Table, Spinner } from 'react-bootstrap'
import { AuthContext } from '../../AuthContext'
import { Helmet } from 'react-helmet'
import { hasPermission } from '../../helpers/hasPermission'
import { FaPencilAlt, FaTrashAlt } from 'react-icons/fa'

import toast from 'react-hot-toast'

import apiClient from '../../api/axiosClient'
const ConfirmationModal = React.lazy(() => import('../../components/mycomponent/ConfirmationModal'))

import '../sidebarCSS/comStyle.css'
import '../sidebarCSS/table.css'

const RolePermission = () => {
  const { userData } = useContext(AuthContext)
  const [data, setData] = useState([])
  const [permissions, setPermissions] = useState([])

  const [formData, setFormData] = useState({
    roleName: '',
    priority: '',
  })
  const [selectedPermissions, setSelectedPermissions] = useState([])

  const [error, setError] = useState({})
  const [isEdit, setIsEdit] = useState(false)
  const [isLoading, setIsLoading] = useState('')

  const [confirmState, setConfirmState] = useState({
    show: false,
    message: '',
    onConfirm: () => {},
  })

  const togglePermission = (code) => {
    setSelectedPermissions((prev) =>
      prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code],
    )
  }

  const isChecked = (code) => selectedPermissions.includes(code)

  //get role
  const getRole = async () => {
    try {
      setIsLoading('role-loading')
      const response = await apiClient.get('/user/get-role-list')
      const roleList = response.data.data || []
      setData(roleList)

      // Default open in update mode with Admin role when available.
      if (!isEdit && roleList.length > 0) {
        const defaultRole =
          roleList.find((r) => (r?.roleName || '').toLowerCase() === 'admin') || roleList[0]

        if (defaultRole) {
          setFormData({
            roleName: defaultRole.roleName,
            priority: defaultRole.priority,
            _id: defaultRole._id,
          })
          setSelectedPermissions(defaultRole.permissions || [])
          setIsEdit(true)
        }
      }
    } catch (error) {
      setData([])
    } finally {
      setIsLoading('')
    }
  }

  //get permission
  const getPermissionList = async () => {
    try {
      const response = await apiClient.get('/user/get-permission-list')
      setPermissions(response.data.data)
    } catch (error) {
      setPermissions([])
    }
  }

  //save data in backend
  const handleSubmit = async () => {
    if (!isEdit) {
      toast.error('Creating new roles is disabled')
      return
    }

    const err = {}
    if (formData.roleName.trim() === '') {
      err.roleName = 'Role name is required.'
    }
    if (formData.priority === '') {
      err.priority = 'Priority is required.'
    }

    if (selectedPermissions?.length === 0) {
      err.permissions = 'Select permission'
      toast.error('Select atleast one permission')
    }
    setError(err)
    if (Object.keys(err).length > 0) return

    const payload = {
      ...formData,
      permissions: selectedPermissions,
    }

    setConfirmState({
      show: true,
      message: 'Do you want to update permissions?',
      onConfirm: async () => {
        try {
          setIsLoading('submit')

          payload.roleId = formData._id
          const response = await apiClient.put('/user/update-role', payload)

          toast.success(response.data.message)
          await getRole()
        } catch (error) {
          toast.error(error?.data?.message || 'Internal server error. Try after sometime.')
        } finally {
          setIsLoading('')
          setConfirmState({ show: false, message: '', onConfirm: null })
        }
      },
    })
  }

  //delete role
  const deleteRole = async (roleId) => {
    setConfirmState({
      show: true,
      message: 'Do you want to delete role?',
      onConfirm: async () => {
        try {
          setIsLoading('delete')
          const response = await apiClient.delete('/user/delete-role', {
            data: {
              roleId: roleId,
            },
          })
          toast.success(response.data.message)
          getRole()
        } catch (error) {
          toast.error(error?.data?.message || 'Internal server error. Try after sometime.')
        } finally {
          setIsLoading('')
          setConfirmState({ show: false, message: '', onConfirm: null })
        }
      },
    })
  }

  //handle edit when click on edit icon
  const handleEdit = (data) => {
    setFormData({
      roleName: data.roleName,
      priority: data.priority,
      _id: data._id,
    })

    setSelectedPermissions(data.permissions || [])
    setIsEdit(true)
  }

  const resetForm = () => {
    setFormData({
      roleName: '',
      priority: '',
    })
    setSelectedPermissions([])
    setIsEdit(false)
  }

  useEffect(() => {
    getRole()
    getPermissionList()
  }, [])

  return (
    <div className="w-100 mt-2">
      <Helmet>
        <title>Roles & Permissions — Clientmark</title>
      </Helmet>

      <Row className="g-3">
        {/* left side section: Role Permissions Editor */}
        <Col xs={12} xl={7} xxl={8}>
          <Card className="shadow-xs border">
            <Card.Header className="mainBGColor text-white py-2 fw-bold d-flex align-items-center justify-content-between">
              <span>{isEdit ? 'Update Permissions' : 'Role Update'}</span>
              {isEdit && (
                <span className="badge bg-primary text-white text-xs px-2 py-1">
                  Editing: {formData.roleName}
                </span>
              )}
            </Card.Header>
            <Card.Body className="p-3 sm:p-4">
              {!isEdit ? (
                <div className="text-muted small py-3">
                  Select a role from the role list to view and update permissions.
                </div>
              ) : (
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Role Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        value={formData.roleName}
                        disabled
                        className="underline-input"
                        placeholder="Enter role name"
                      />
                      {error.roleName && <div className="text-danger small">{error.roleName}</div>}
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Priority <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="number"
                        min={1}
                        value={formData.priority}
                        disabled
                        className="underline-input"
                        placeholder="Enter priority"
                      />
                      {error.priority && <div className="text-danger small">{error.priority}</div>}
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <div className="table-scroll-container mb-3" style={{ maxHeight: '420px', overflowY: 'auto', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                      <Table bordered hover striped className="user-table mb-0 align-middle">
                        <thead className="sticky-top">
                          <tr>
                            <th>Permission</th>
                            <th style={{ width: '80px', textAlign: 'center' }}>Create</th>
                            <th style={{ width: '80px', textAlign: 'center' }}>View</th>
                            <th style={{ width: '80px', textAlign: 'center' }}>Update</th>
                            <th style={{ width: '80px', textAlign: 'center' }}>Delete</th>
                          </tr>
                        </thead>

                        <tbody>
                          {permissions.map((perm) => {
                            const mapAction = {
                              create: perm.subPermission.find((p) => p.code.startsWith('add:')),
                              view: perm.subPermission.find((p) => p.code.startsWith('view:')),
                              update: perm.subPermission.find((p) => p.code.startsWith('update:')),
                              delete: perm.subPermission.find((p) => p.code.startsWith('delete:')),
                            }

                            return (
                              <tr key={perm._id}>
                                <td className="fw-semibold">{perm.permissionName}</td>

                                {['create', 'view', 'update', 'delete'].map((action) => (
                                  <td key={action} className="text-center">
                                    {mapAction[action] ? (
                                      <Form.Check
                                        type="checkbox"
                                        className="d-inline-block"
                                        checked={isChecked(mapAction[action].code)}
                                        onChange={() => togglePermission(mapAction[action].code)}
                                      />
                                    ) : (
                                      <span className="text-muted">-</span>
                                    )}
                                  </td>
                                ))}
                              </tr>
                            )
                          })}
                        </tbody>
                      </Table>
                    </div>
                  </Col>

                  <Col md={12}>
                    {hasPermission(userData, 'update:role') && (
                      <Button
                        className="button"
                        onClick={handleSubmit}
                        disabled={isLoading === 'submit'}
                      >
                        {isLoading === 'submit' ? (
                          <Spinner size="sm" animation="border" />
                        ) : (
                          'Update Permissions'
                        )}
                      </Button>
                    )}

                    <Button className="button ms-2" onClick={resetForm}>
                      Cancel
                    </Button>
                  </Col>
                </Row>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* right side section: All Roles Table */}
        <Col xs={12} xl={5} xxl={4}>
          <Card className="shadow-xs border">
            <Card.Header className="mainBGColor text-white py-2 fw-bold d-flex justify-content-between align-items-center">
              <span>All Roles</span>
              <span className="badge bg-secondary text-white font-monospace" style={{ fontSize: '11px' }}>
                {data.length} Roles
              </span>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="table-scroll-container border-0 rounded-0" style={{ maxHeight: 'calc(100vh - 210px)', overflowY: 'auto', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                <Table bordered hover striped className="user-table align-middle mb-0">
                  <thead className="sticky-top">
                    <tr>
                      <th style={{ width: '45px', textAlign: 'center' }}>Sr</th>
                      <th style={{ minWidth: '110px' }}>Role</th>
                      <th style={{ width: '60px', textAlign: 'center' }}>Users</th>
                      <th style={{ width: '85px', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {isLoading === 'role-loading' ? (
                      <tr>
                        <td colSpan="4" className="text-center py-4">
                          <Spinner size="sm" animation="border" />
                        </td>
                      </tr>
                    ) : data.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center py-4 text-muted">
                          --- No Role Found ---
                        </td>
                      </tr>
                    ) : (
                      data?.map((d, idx) => (
                        <tr key={d._id} className={formData._id === d._id ? 'table-active' : ''}>
                          <td className="text-center font-monospace text-muted">{idx + 1}</td>
                          <td className="fw-semibold text-wrap" style={{ minWidth: '130px' }}>{d.roleName}</td>
                          <td className="text-center">
                            <span className="badge bg-light text-dark border font-monospace">
                              {d.employeeCount || 0}
                            </span>
                          </td>
                          <td className="text-center" style={{ whiteSpace: 'nowrap' }}>
                            <div className="d-inline-flex gap-1 justify-content-center">
                              {hasPermission(userData, 'update:role') && (
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  className="p-1 px-2"
                                  onClick={() => handleEdit(d)}
                                  title="Edit Permissions"
                                >
                                  <FaPencilAlt size={12} />
                                </Button>
                              )}
                              {hasPermission(userData, 'delete:role') && (
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  className="p-1 px-2"
                                  disabled={isLoading === 'delete'}
                                  onClick={() => deleteRole(d._id)}
                                  title="Delete Role"
                                >
                                  {isLoading === 'delete' ? (
                                    <Spinner animation="border" size="sm" />
                                  ) : (
                                    <FaTrashAlt size={12} />
                                  )}
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ConfirmationModal
        show={confirmState.show}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, show: false }))}
      />
    </div>
  )
}

export default RolePermission
