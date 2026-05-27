import React, { useState, useEffect } from 'react';
import DeliveryLayout from './DeliveryLayout';
import { dpAuthAPI } from '../../services/api';
import { connectSocket } from '../../services/socket';
import { useDeliveryPartner } from '../../context/DeliveryPartnerContext';
import toast from 'react-hot-toast';

const AvailableOrders = () => {
  const { partner } = useDeliveryPartner();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(null);

  const fetchOrders = async () => {
    try {
      const res = await dpAuthAPI.getAvailableOrders();
      setAssignments(res.data.assignments);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Live updates via socket
    if (partner) {
      const socket = connectSocket({ role: 'deliveryPartner', _id: partner._id });
      socket.on('new-delivery-available', () => {
        fetchOrders();
        toast('📦 New delivery available!', { icon: '🔔' });
      });
      socket.on('new-order-assigned', () => {
        fetchOrders();
      });
    }
  }, [partner]);

  const handleAccept = async (assignmentId) => {
    if (!partner?.isApproved) {
      toast.error('Your account is pending approval');
      return;
    }
    setAccepting(assignmentId);
    try {
      await dpAuthAPI.acceptOrder(assignmentId);
      toast.success('Order accepted! Head to the shop. 🏪');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept order');
    } finally {
      setAccepting(null);
    }
  };

  return (
    <DeliveryLayout title="📦 Available Orders">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <p className="text-muted mb-0">{assignments.length} orders waiting for pickup</p>
        <button className="btn btn-outline-primary rounded-pill btn-sm" onClick={fetchOrders}>
          <i className="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-5 bg-white rounded-4 shadow-sm">
          <div style={{ fontSize: '4rem' }}>📭</div>
          <h5 className="mt-3 fw-bold">No orders available right now</h5>
          <p className="text-muted">New orders will appear here automatically</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {assignments.map(a => (
            <div key={a._id} className="bg-white rounded-4 shadow-sm overflow-hidden">
              <div className="p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h6 className="fw-bold mb-1">Order #{a.order?.orderId}</h6>
                    <span className="badge bg-warning text-dark">Pending Pickup</span>
                  </div>
                  <div className="text-end">
                    <div className="fw-bold" style={{ color: '#2e7d32', fontSize: '1.2rem' }}>
                      ₹{a.order?.totalAmount?.toFixed(2)}
                    </div>
                    <small className="text-muted">{a.order?.items?.length} items</small>
                  </div>
                </div>

                {/* Customer info */}
                <div className="p-3 rounded-3 mb-3" style={{ background: '#f8f9fa' }}>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <i className="bi bi-person-fill text-primary"></i>
                    <span className="fw-semibold">{a.order?.user?.name}</span>
                    <a href={`tel:${a.order?.user?.phone}`} className="btn btn-sm btn-outline-success rounded-pill ms-auto py-0">
                      <i className="bi bi-telephone me-1"></i>{a.order?.user?.phone}
                    </a>
                  </div>
                  <div className="d-flex align-items-start gap-2">
                    <i className="bi bi-geo-alt-fill text-danger mt-1"></i>
                    <span className="small text-muted">
                      {a.customerAddress?.addressLine1}, {a.customerAddress?.city} - {a.customerAddress?.pincode}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="mb-3">
                  <p className="fw-semibold small mb-2">Order Items:</p>
                  <div className="d-flex flex-wrap gap-2">
                    {a.order?.items?.map((item, i) => (
                      <span key={i} className="badge bg-light text-dark border">
                        {item.name} × {item.quantity}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    className="btn btn-success rounded-pill fw-bold flex-grow-1"
                    onClick={() => handleAccept(a._id)}
                    disabled={accepting === a._id || !partner?.isApproved}>
                    {accepting === a._id
                      ? <><span className="spinner-border spinner-border-sm me-2"></span>Accepting...</>
                      : <><i className="bi bi-check-circle me-2"></i>Accept Order</>}
                  </button>
                  <a href={`https://wa.me/${a.order?.user?.phone}`} target="_blank" rel="noreferrer"
                    className="btn btn-outline-success rounded-pill">
                    <i className="bi bi-whatsapp"></i>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DeliveryLayout>
  );
};

export default AvailableOrders;
