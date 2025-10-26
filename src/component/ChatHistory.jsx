const ChatHistory = ({ history }) => {
  if (history.length === 0) {
    return (
      <div className="chat-history">
        <h4>Chat History</h4>
        <p className="empty-history">No chat history yet</p>
      </div>
    )
  }

  return (
    <div className="chat-history">
      <h4>Chat History</h4>
      <div className="history-list">
        {history.map((item, index) => (
          <div key={index} className="history-item">
            <div className="prompt">
              <strong>You:</strong> {item.prompt}
            </div>
            <div className="response">
              <strong>AI:</strong> {item.response}
            </div>
            <div className="timestamp">
              {item.timestamp.toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ChatHistory