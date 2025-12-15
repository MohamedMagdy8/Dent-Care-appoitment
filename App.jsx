import 'bootstrap/dist/css/bootstrap.min.css';
import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom'
import Login from './pages/Login';
import Admindashboard from './pages/admin-dashboard';
import EmployeeDashboard from './pages/employee-dashboard';
import PrivateRoutes from './utils/privateroutes';
import RoleBaseRoutes from './utils/RoleBaseRoutes';
import AdminSummary from './components/Dashboard/AdminSummary';
import ManageDoctors from './components/Doctors/ManageDoctors';
import AddDoctor from './components/Doctors/AddDoctor';
import EditDoctor from './components/Doctors/EditDoctor';
import Register from './pages/register';
import ManageUsers from './components/patients/managePatients';
import DoctorSummary from './components/Dashboard/DoctorSummary';
import DoctorProfile from './components/Dashboard/DoctorProfile';
import DoctorAppointments from './components/Dashboard/DoctorAppointments';
import UserDashboard from './pages/user-dashboard';
import HomePage from './components/userbeforelogin/userpage'
import ManageAppointments from './components/appointments/appointments';
import SendNotification from './components/notification';
import PatientProfile from './components/userpageafterlogin/PatientProfile';
function App(){
  return(
   <BrowserRouter>
    <Routes>
      <Route path='/' element={<HomePage />} />
      <Route path='/register' element={<Register />} />
      <Route path='/login' element={<Login/>}></Route>
      <Route path='/admin-dashboard' element={ 
        <PrivateRoutes>
           <RoleBaseRoutes requiredRole={["admin"]}>
              <Admindashboard/>
           </RoleBaseRoutes>
        </PrivateRoutes>
        }>
        <Route index element={<AdminSummary/>}></Route>
        <Route path="/admin-dashboard/doctors" element={<ManageDoctors/>}></Route>
        <Route path="/admin-dashboard/add-doctor" element={<AddDoctor/>}></Route>
        <Route path="/admin-dashboard/doctor/:id" element={<EditDoctor/>}></Route>
        <Route path="/admin-dashboard/patients" element={<ManageUsers/>}></Route>
        </Route>
      <Route path='/doctor-dashboard' element={<PrivateRoutes>
           <RoleBaseRoutes requiredRole={["doctor"]}>
              <EmployeeDashboard/>
           </RoleBaseRoutes>
        </PrivateRoutes>
       }>
       <Route index element={<DoctorSummary/>}></Route>
       <Route path="/doctor-dashboard/profile" element={<DoctorProfile/>}></Route>
       <Route path="/doctor-dashboard/appointments" element={<DoctorAppointments/>}></Route>
       <Route path="/doctor-dashboard/notification" element={<SendNotification/>}></Route>

      </Route>
      <Route path='/user-dashboard' element={<PrivateRoutes>
           <RoleBaseRoutes requiredRole={["user"]}>
              <UserDashboard/>
           </RoleBaseRoutes>
        </PrivateRoutes> }>
      </Route>

      <Route path='/patient-profile' element={<PrivateRoutes>
           <RoleBaseRoutes requiredRole={["user"]}>
              <PatientProfile/>
           </RoleBaseRoutes>
        </PrivateRoutes> }>
      </Route>

    </Routes>
   </BrowserRouter>
  )
}
export default App