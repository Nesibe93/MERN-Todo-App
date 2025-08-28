import { useEffect, useState } from "react";
import axios from "axios";

//ikonlar
const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
  </svg>
);

const SaveIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
);

// Backend'in genel URL'i
const API_URL = "http://localhost:5000/api/todos"; 

export default function App() {
  const [todos, setTodos] = useState([]);
  const [newTodoText, setNewTodoText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [editedText, setEditedText] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Verileri backend'den çekmek için useEffect hook'u
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await axios.get(API_URL);
        setTodos(response.data);
      } catch (error) {
        console.error("Görevler çekilirken bir hata oluştu:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTodos();
  }, []);

  // Arama işlevi için yeni useEffect hook'u
  useEffect(() => {
    const searchTodos = async () => {
      if (searchTerm.length > 0) {
        try {
          const response = await axios.get(`${API_URL}/search?q=${searchTerm}`);
          setTodos(response.data);
        } catch (error) {
          console.error("Görevler aranırken bir hata oluştu:", error);
        }
      } else {
        // Arama kutusu boşsa tüm görevleri yeniden getir
        const fetchAllTodos = async () => {
          try {
            const response = await axios.get(API_URL);
            setTodos(response.data);
          } catch (error) {
            console.error("Tüm görevler çekilirken bir hata oluştu:", error);
          }
        };
        fetchAllTodos();
      }
    };

    const timeoutId = setTimeout(() => {
      searchTodos();
    }, 500); // 500ms gecikme ile arama yap

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Backend'e yeni bir görev eklemek için fonksiyon
  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;

    try {
      const response = await axios.post(API_URL, { text: newTodoText });
      setTodos(prevTodos => [response.data, ...prevTodos]);
      setNewTodoText("");
      setSearchTerm("");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Görev eklenirken bir hata oluştu:", error);
    }
  };

  // Bir görevin durumunu backend'de değiştirmek için fonksiyon
  const toggleTodo = async (id, completed) => {
    try {
      const response = await axios.patch(`${API_URL}/${id}`, { completed: !completed });
      setTodos(todos.map((t) => (t._id === id ? response.data : t)));
    } catch (error) {
      console.error("Görev durumu güncellenirken bir hata oluştu:", error);
    }
  };

  // Bir görevi backend'den silmek için fonksiyon
  const deleteTodo = (id) => {
    setTodos(currentTodos => currentTodos.map(todo => todo._id === id ? { ...todo, isDeleting: true } : todo));

    setTimeout(async () => {
      try {
        await axios.delete(`${API_URL}/${id}`);
        setTodos(currentTodos => currentTodos.filter((todo) => todo._id !== id));
      } catch (error) {
        console.error("Görev silinirken bir hata oluştu:", error);
        setTodos(currentTodos => currentTodos.map(todo => todo._id === id ? { ...todo, isDeleting: false } : todo));
      }
    }, 1200);
  };

  // Bir görevi düzenlemeye başlamak için fonksiyon
  const startEditing = (todo) => {
    setEditingTodo(todo._id);
    setEditedText(todo.text);
  };

  // Düzenlenen görev metnini backend'de kaydetmek için fonksiyon
  const saveEdit = async (id) => {
    if (!editedText.trim()) return;
    try {
      const response = await axios.patch(`${API_URL}/${id}`, { text: editedText });
      setTodos(todos.map((t) => (t._id === id ? response.data : t)));
      setEditingTodo(null);
      setEditedText("");
    } catch (error) {
      console.error("Görev güncellenirken bir hata oluştu:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
        <div className="text-xl text-gray-700">Yükleniyor...</div>
      </div>
    );
  }

  const sortedTodos = todos.sort((a, b) => (a.completed === b.completed) ? 0 : a.completed ? 1 : -1);

  return (
    <>
      <style>{`
        /* Not defteri kağıdı görünümü için arka plan stili */
        .notebook-paper-bg {
            background-color: #FEFCF3; /* Kremsi kağıt rengi */
            background-image:
                linear-gradient(to bottom, transparent 27px, #A9C9E8 28px), /* Açık mavi yatay çizgiler */
                linear-gradient(to right, #E86A77 1px, transparent 1px);  /* Kırmızı dikey çizgi */
            background-size: 100% 28px, 100% 100%;
            background-position: 0 0, 40px 0;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            padding-left: 50px;
        }
        .dust-particle {
          position: absolute;
          background-color: #CBD5E1;
          border-radius: 50%;
          animation: dust-animation 1.2s forwards;
          opacity: 0.9;
        }
        @keyframes dust-animation {
          0% { transform: translate(0, 0) scale(1.5); opacity: 0.9; }
          100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
        }
        .modal-enter {
            animation: modal-enter-animation 0.3s ease-out forwards;
        }
        @keyframes modal-enter-animation {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .handwriting-font {
          font-family: "Shadows Into Light", sans-serif;
        }
        .stylish-button {
          /* 3D efekti için renkler ve gölgeler */
          background-color: #7B3EAB;
          background-image: linear-gradient(135deg, #A866E5 0%, #7B3EAB 100%);
          color: white;
          transition: all 0.2s ease-in-out;
          border-radius: 9999px;
          box-shadow: 0 8px 15px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.1);
        }
        .stylish-button:hover {
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 12px 20px rgba(0,0,0,0.25), 0 4px 8px rgba(0,0,0,0.15);
        }
        .stylish-button:active {
          transform: translateY(1px) scale(0.95);
          box-shadow: 0 4px 8px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.05);
        }
        .paper-modal {
          background-color: #F8F4E3; /* Saman kağıdı rengi */
          border-radius: 16px;
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
          border: 1px solid #DED7C7;
        }
        .line-height-fix {
          line-height: 28px; /* Not kağıdı çizgisiyle hizalamak için satır yüksekliği */
        }
      `}</style>
      <script src="https://cdn.tailwindcss.com"></script>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Shadows+Into+Light&display=swap" rel="stylesheet" />
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
        <div className="notebook-paper-bg rounded-lg w-full max-w-lg p-6 relative">
          <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center handwriting-font">
            Görevler
          </h1>
          <div className="relative mb-6">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <SearchIcon />
            </span>
            <input
              className="w-full outline-none pl-10 pr-4 py-3 text-gray-700 placeholder-gray-400 bg-transparent text-lg border-b-2 border-gray-300 focus:border-blue-400 transition-colors handwriting-font line-height-fix"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Görev ara..."
            />
          </div>
          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-2 pb-20">
            {isLoading ? (
                <p className="text-center text-gray-500 mt-8 handwriting-font">Yükleniyor...</p>
            ) : todos.length === 0 ? (
                <p className="text-center text-gray-500 mt-8 handwriting-font">Henüz görev eklenmedi.</p>
            ) : (
                sortedTodos.map((todo) => (
                    <div key={todo._id} className={`relative overflow-hidden transition-all duration-500 ease-in-out ${todo.isDeleting ? 'scale-95 opacity-0 max-h-0 py-0 my-0' : 'max-h-40 py-2 my-2'}`}>
                        {todo.isDeleting && (
                            <div className="absolute inset-0 pointer-events-none">
                                {Array.from({ length: 30 }).map((_, i) => {
                                    const size = Math.random() * 5 + 2;
                                    const dx = (Math.random() - 0.5) * 120 + 'px';
                                    const dy = (Math.random() - 0.5) * 120 + 'px';
                                    return (<div key={i} className="dust-particle" style={{ width: `${size}px`, height: `${size}px`, top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, '--dx': dx, '--dy': dy, animationDelay: `${Math.random() * 0.4}s` }} />);
                                })}
                            </div>
                        )}
                        <div className={`flex items-center justify-between p-2 rounded-lg transition-opacity duration-300 ${todo.isDeleting ? 'opacity-0' : 'opacity-100'}`}>
                            {editingTodo === todo._id ? (
                                <form onSubmit={(e) => { e.preventDefault(); saveEdit(todo._id); }} className="flex items-center gap-x-2 w-full bg-transparent backdrop-blur-sm rounded-lg">
                                    <input
                                        className="flex-grow outline-none px-4 py-2 text-gray-700 bg-transparent text-lg handwriting-font"
                                        type="text"
                                        value={editedText}
                                        onChange={(e) => setEditedText(e.target.value)}
                                        autoFocus
                                    />
                                    <button type="submit" className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg">
                                        <SaveIcon />
                                    </button>
                                </form>
                            ) : (
                                <>
                                    <div className="flex items-center gap-x-4">
                                        <button onClick={() => toggleTodo(todo._id, todo.completed)} className={`flex-shrink-0 h-5 w-5 border-2 rounded-full flex items-center justify-center transition-all duration-300 ${todo.completed ? "bg-green-500 border-green-500" : "border-red-400 bg-white"}`}>
                                            {todo.completed && <CheckIcon />}
                                        </button>
                                        <span className={`text-lg font-medium transition-colors handwriting-font ${todo.completed ? 'line-through text-red-400' : 'text-gray-700'}`}>{todo.text}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <button onClick={() => startEditing(todo)} className="p-2 text-gray-400 hover:text-blue-500 rounded-lg">
                                            <EditIcon />
                                        </button>
                                        <button onClick={() => deleteTodo(todo._id)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg">
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                ))
            )}
          </div>
          <div className="absolute bottom-6 right-6">
            <button onClick={() => setIsModalOpen(true)} className="stylish-button h-16 w-16 flex items-center justify-center">
              <PlusIcon />
            </button>
          </div>
        </div>
      </div>
      
      {/* Yeni Görev Ekleme Modalı */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal-enter">
          <div className="p-8 rounded-2xl shadow-2xl w-full max-w-md transform transition-all paper-modal">
              <h2 className="text-3xl font-bold mb-6 text-gray-800 handwriting-font">Yeni Bir Görev Ekle</h2>
              <form onSubmit={addTodo}>
                  <input
                    className="w-full outline-none px-4 py-3 text-gray-700 placeholder-gray-400 bg-gray-100 rounded-lg text-lg mb-6 border-2 border-transparent focus:border-blue-400 transition-colors handwriting-font"
                    type="text"
                    value={newTodoText}
                    onChange={(e) => setNewTodoText(e.target.value)}
                    placeholder="Görevinizi girin"
                    autoFocus
                    required
                  />
                  <div className="flex justify-end gap-4">
                      <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-gray-600 bg-gray-200 rounded-lg hover:bg-gray-300 font-semibold transition-colors handwriting-font">İptal</button>
                      <button type="submit" className="px-6 py-2 text-white bg-blue-500 rounded-lg hover:bg-blue-600 font-semibold transition-colors shadow-md hover:shadow-lg handwriting-font">Ekle</button>
                  </div>
              </form>
          </div>
        </div>
      )}
    </>
  );
}
















/*******************************************************
 * önceki kodlarım
import { useEffect,useState } from "react";

import {MdOutlineDone} from  "react-icons/md";
import {IoClose} from "react-icons/io5";
import { MdModeEditOutline } from "react-icons/md";
import {FaTrash} from "react-icons/fa6";
import { IoClipboardOutline } from "react-icons/io5"; 


import axios from "axios";
function App(){
  const[newTodo,setNewTodo]=useState("");
 const[todos,setTodos]=useState([]);
 const[editingTodo,setEditingTodo]=useState(null);
 const[editedText,setEditedText]=useState("");

const addTodo = async (e) => {
  e.preventDefault();
  if(!newTodo.trim()) return;
  try{
    const response = await axios.post("/api/todos", { text: newTodo });
    setTodos([...todos, response.data]);
    setNewTodo("");
  }
  catch (error) {
    console.log("Error adding todo:", error)
}
};
const fetchTodos = async () => {
  try {
    const response = await axios.get("/api/todos");
    console.log(response.data);
    setTodos(response.data);
  } catch (error) {
    console.log("Error fetching todos:", error);
  }
};

useEffect(() => {
  fetchTodos();
}, []);

const startEditing = (todo) => {
  setEditingTodo(todo._id);
  setEditedText(todo.text);
};
const saveEdit = async(id) => {
  try {
 const response = await axios.patch(`/api/todos/${id}`, { text: editedText,
 });
 setTodos(todos.map((todo) => (todo._id === id ? response.data : todo)));
  setEditingTodo(null);
}
catch (error) {
console.log("Error updating todo:", error);
}
};
const deleteTodo = async (id) => {
  try {
    await axios.delete(`/api/todos/${id}`);
    setTodos(todos.filter((todo) => todo._id !== id));
  }
  catch (error) {
    console.log("Error deleting todo:", error);
  }
};

const toggleTodo = async (id) => {
  try {
    const todo = todos.find((t) => t._id === id);
    const response = await axios.patch(`/api/todos/${id}`,{
      completed: !todo.completed
    });
    setTodos(todos.map((t) => (t._id === id ? response.data : t)));
  }
  catch (error) {
    console.log("Error toggling todo:", error);
  }
};
  

  return (
  <div className="min-h-screen bg-gradient-to-br from gray-50 to-gray-100 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8">
      
    <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">Görev Listesi</h1>
    
    <form onSubmit={addTodo}
     className="flex items-center gap-2 shadow-sm border border-gray-200 p-2 rounded-lg">
      <input 
      className="flex-1 outline-none px-3 py-2 text-gray-700 placeholder-gray-400"
      type="text" value={newTodo} 
      onChange={(e) => setNewTodo(e.target.value)}
      placeholder="Ne yapılması gerekiyor?"
      required/>
      <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md font-medium cursor-pointer">Görev Ekle</button>

    </form>
    <div className="mt-4">
      {todos.length === 0 ? (
        <div></div>
      ) : (
        <div className="flex flex-col gap-4">
          {todos.map((todo) => (
            <div key={todo._id}>
              {editingTodo === todo._id ? (
<div className="flex items-center gap-x-3">
                <input
                className="flex-1 p-3 border rounded-lg border-gray-200 outline-none focus:ring-2 focus:ring-blue-300 text-gray-700 shadow-inner"
                 type="text"
                  value={editedText} 
                  onChange={(e) => setEditedText(e.target.value)} 
                  />

                  <div className="flex gap-x-2">
                    <button
                    onClick={()=> saveEdit(todo._id)} className="px-4 py-2 bg-green-500 hover:bg-green-600 cursor-pointer text-white rounded-lg">
                    <MdOutlineDone/>
                  </button>

                  <button 
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 cursor-pointer text-gray-700 rounded-lg"
                  onClick={()=> setEditingTodo(null)}
                  >
                    <IoClose/>
                  </button>
                  </div>
</div>
              ):(
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-x-4 overflow-hidden">
                      <button
                      onClick={() => toggleTodo(todo._id)}
                      className={`flex-shrink-0 h-6 w-6 border rounded-full flex items-center justify-center ${
                        todo.completed
                      ? "bg-green-500 border-green-500"
                      : "border-gray-300 hover:border-blue-400"
                      }`}>
                      {todo.completed && <MdOutlineDone />}
                    </button>
                    <span className="text-gray-800 truncate font-medium">
                      {todo.text}
                    </span>
                    </div>
                    <div className="flex gap-x-2">
                      <button className="p-2 text-blue-500 hover:text-blue-700 rounded-lg hover:bg-blue-50 duration-100" onClick={() => startEditing(todo)}>
                      <MdModeEditOutline />
                    </button>
                    <button
                    onClick={() => deleteTodo(todo._id)} className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 duration-200">
                      <FaTrash />
                    </button>
                    </div>
                  </div>
                  </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
</div>
</div>
  );
} 
export default App; */