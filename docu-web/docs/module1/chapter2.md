---
sidebar_position: 2
---

# Chapter 2: ROS 2 Programming with rclpy

In the previous chapter, we explored the core concepts of ROS 2 and set up our development environment. Now, it's time to get our hands dirty with programming! This chapter will guide you through developing ROS 2 applications using `rclpy`, the Python client library for ROS 2.

## 2.1 Introduction to `rclpy`

`rclpy` is the Python API for ROS 2, allowing you to write ROS 2 nodes in Python. It provides a convenient and high-level interface to interact with the underlying ROS 2 communication mechanisms. If you're familiar with Python, `rclpy` makes it straightforward to build sophisticated robotic applications.

## 2.2 Creating Your First ROS 2 Node

Every ROS 2 application starts with one or more nodes. A node is essentially a Python script that uses `rclpy` to communicate with other nodes. Let's create a simple "hello world" node.

### 2.2.1 Project Setup

First, we need to create a ROS 2 package. A package is a container for ROS 2 code, executables, libraries, and other files.

```bash
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws/src
ros2 pkg create --build-type ament_python my_robot_controller
cd my_robot_controller
mkdir my_robot_controller/nodes
touch my_robot_controller/nodes/simple_node.py
```

This creates a package named `my_robot_controller` and a `nodes` directory within it, where we'll place our Python scripts.

### 2.2.2 The `simple_node.py` Content

Now, open `my_robot_controller/nodes/simple_node.py` and add the following code:

```python
# my_robot_controller/nodes/simple_node.py

import rclpy
from rclpy.node import Node

class SimpleNode(Node):

    def __init__(self):
        super().__init__('simple_node')
        self.get_logger().info("Simple node has been started!")

def main(args=None):
    rclpy.init(args=args)  # Initialize rclpy
    node = SimpleNode()    # Create our node
    rclpy.spin(node)       # Keep the node alive until it's shutdown
    node.destroy_node()    # Destroy the node explicitly
    rclpy.shutdown()       # Shutdown rclpy

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `import rclpy` and `from rclpy.node import Node`: Import the necessary `rclpy` libraries.
*   `class SimpleNode(Node):`: Our node class inherits from `rclpy.node.Node`.
*   `super().__init__('simple_node')`: Calls the parent class constructor and gives our node a name: `simple_node`.
*   `self.get_logger().info(...)`: Used for logging messages from our node.
*   `rclpy.init(args=args)`: Initializes the `rclpy` library.
*   `rclpy.spin(node)`: Keeps the node running until it's explicitly shut down (e.g., by pressing Ctrl+C).
*   `node.destroy_node()` and `rclpy.shutdown()`: Clean up resources when the node is stopped.

### 2.2.3 Update `setup.py`

For ROS 2 to find and run your Python node, you need to tell it about your executable. Open `setup.py` in your `my_robot_controller` package and add an `entry_point` for your node. Find the `entry_points` dictionary and add the following:

```python
# setup.py (excerpt)

    entry_points={
        'console_scripts': [
            'simple_node = my_robot_controller.nodes.simple_node:main',
        ],
    },
```

### 2.2.4 Build and Run Your Node

Now, build your package from the workspace root:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
```

Source your workspace to make your new package visible:

```bash
source install/setup.bash
```

Finally, run your node:

```bash
ros2 run my_robot_controller simple_node
```

You should see `[INFO] [simple_node]: Simple node has been started!` printed in your terminal.

## 2.3 Publishers and Subscribers (Topics)

The most fundamental communication pattern in ROS 2 is the **topic**, used for streaming asynchronous data. Let's create a publisher and a subscriber.

### 2.3.1 Creating a Publisher Node (`publisher_node.py`)

Create a new file `my_robot_controller/nodes/publisher_node.py`:

```python
# my_robot_controller/nodes/publisher_node.py

import rclpy
from rclpy.node import Node
from std_msgs.msg import String # Standard ROS 2 message type for strings

class MinimalPublisher(Node):

    def __init__(self):
        super().__init__('minimal_publisher')
        # Create a publisher that publishes String messages to 'topic' every 0.5 seconds
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello ROS 2 from Python: {self.i}'
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1

def main(args=None):
    rclpy.init(args=args)
    minimal_publisher = MinimalPublisher()
    rclpy.spin(minimal_publisher)
    minimal_publisher.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `from std_msgs.msg import String`: Imports a standard message type for strings. ROS 2 has many pre-defined message types.
*   `self.create_publisher(String, 'topic', 10)`: Creates a publisher that publishes `String` messages on the topic named `topic` with a queue size of 10.
*   `self.create_timer(timer_period, self.timer_callback)`: Sets up a timer to call `timer_callback` every `timer_period` seconds.
*   `self.publisher_.publish(msg)`: Publishes the message to the topic.

### 2.3.2 Creating a Subscriber Node (`subscriber_node.py`)

Create a new file `my_robot_controller/nodes/subscriber_node.py`:

```python
# my_robot_controller/nodes/subscriber_node.py

import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class MinimalSubscriber(Node):

    def __init__(self):
        super().__init__('minimal_subscriber')
        # Create a subscriber that subscribes to String messages from 'topic'
        self.subscription = self.create_subscription(
            String,
            'topic',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info(f'I heard: "{msg.data}"')

def main(args=None):
    rclpy.init(args=args)
    minimal_subscriber = MinimalSubscriber()
    rclpy.spin(minimal_subscriber)
    minimal_subscriber.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `self.create_subscription(String, 'topic', self.listener_callback, 10)`: Creates a subscriber that listens for `String` messages on the `topic` and calls `listener_callback` whenever a message is received.

### 2.3.3 Update `setup.py` and Run

Add the new nodes to `setup.py` under `entry_points`:

```python
# setup.py (excerpt)

    entry_points={
        'console_scripts': [
            'simple_node = my_robot_controller.nodes.simple_node:main',
            'publisher_node = my_robot_controller.nodes.publisher_node:main',
            'subscriber_node = my_robot_controller.nodes.subscriber_node:main',
        ],
    },
```

Now, build your package again:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 2.1: Publisher and Subscriber Communication**

1.  Open two separate terminal windows.
2.  In **Terminal 1**, run the publisher:

    ```bash
    ros2 run my_robot_controller publisher_node
    ```

3.  In **Terminal 2**, run the subscriber:

    ```bash
    ros2 run my_robot_controller subscriber_node
    ```

You should see the publisher sending messages and the subscriber receiving them, similar to what you saw with the `demo_nodes_py`.

#### Diagram Placeholder: ROS 2 Publisher and Subscriber Interaction
_Placeholder for a diagram showing two nodes, one as a publisher and one as a subscriber, communicating through a common topic. Arrows should indicate data flow from publisher to topic and then to subscriber._

## 2.4 Services

Services are used for synchronous request-response communication. Let's create a simple addition service.

### 2.4.1 Defining a Custom Service (`AddTwoInts.srv`)

First, we need to define our custom service message. Inside your `my_robot_controller` package, create a directory `srv` and a file `AddTwoInts.srv`:

```bash
cd ~/ros2_ws/src/my_robot_controller
mkdir srv
touch srv/AddTwoInts.srv
```

Add the following content to `srv/AddTwoInts.srv`:

```
# Request
int64 a
int64 b
---
# Response
int64 sum
```

**Explanation:**
*   The lines above the `---` are the request fields.
*   The lines below `---` are the response fields.

### 2.4.2 Updating `package.xml` and `CMakeLists.txt`

To use custom services, you need to declare the dependencies in `package.xml` and tell `CMakeLists.txt` to generate the necessary code.

**`package.xml` (add these lines):**

```xml
  <build_depend>rosidl_default_generators</build_depend>
  <exec_depend>rosidl_default_runtime</exec_depend>
  <member_of_group>rosidl_interface_packages</member_of_group>
```

**`CMakeLists.txt` (add these lines, typically after `find_package(ament_python REQUIRED)`):**

```cmake
find_package(rosidl_default_generators REQUIRED)

rosidl_generate_interfaces(${PROJECT_NAME}
  "srv/AddTwoInts.srv"
)
```

### 2.4.3 Creating a Service Server (`add_two_ints_server.py`)

Create `my_robot_controller/nodes/add_two_ints_server.py`:

```python
# my_robot_controller/nodes/add_two_ints_server.py

import rclpy
from rclpy.node import Node

from my_robot_controller.srv import AddTwoInts # Import our custom service message

class AddTwoIntsService(Node):

    def __init__(self):
        super().__init__('add_two_ints_server')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)
        self.get_logger().info('Service server for add_two_ints has been started!')

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'Incoming request: a={request.a}, b={request.b}')
        self.get_logger().info(f'Sending response: sum={response.sum}')
        return response

def main(args=None):
    rclpy.init(args=args)
    add_two_ints_service = AddTwoIntsService()
    rclpy.spin(add_two_ints_service)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `from my_robot_controller.srv import AddTwoInts`: Imports our generated service message type.
*   `self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)`: Creates a service that uses `AddTwoInts` message type, named `add_two_ints`, and calls `add_two_ints_callback` when a request is received.

### 2.4.4 Creating a Service Client (`add_two_ints_client.py`)

Create `my_robot_controller/nodes/add_two_ints_client.py`:

```python
# my_robot_controller/nodes/add_two_ints_client.py

import sys
import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy, HistoryPolicy

from my_robot_controller.srv import AddTwoInts

class AddTwoIntsClient(Node):

    def __init__(self):
        super().__init__('add_two_ints_client')
        # Create a client for the 'add_two_ints' service
        self.cli = self.create_client(AddTwoInts, 'add_two_ints')

        # Wait for the service to be available
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('service not available, waiting again...')
        self.req = AddTwoInts.Request()

    def send_request(self, a, b):
        self.req.a = a
        self.req.b = b
        # Call the service asynchronously
        self.future = self.cli.call_async(self.req)
        # rclpy.spin_until_future_complete(self, self.future) # Blocks until response is received
        # return self.future.result() # Get the result

def main(args=None):
    rclpy.init(args=args)

    if len(sys.argv) != 3:
        print('Usage: ros2 run my_robot_controller add_two_ints_client <int_a> <int_b>')
        sys.exit(1)

    add_two_ints_client = AddTwoIntsClient()
    add_two_ints_client.send_request(int(sys.argv[1]), int(sys.argv[2]))

    while rclpy.ok():
        rclpy.spin_once(add_two_ints_client)
        if add_two_ints_client.future.done():
            try:
                response = add_two_ints_client.future.result()
            except Exception as e:
                add_two_ints_client.get_logger().error(f'Service call failed %r' % (e,))
            else:
                add_two_ints_client.get_logger().info(
                    f'Result of add_two_ints: for {add_two_ints_client.req.a} + {add_two_ints_client.req.b} = {response.sum}'
                )
            break

    add_two_ints_client.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `self.create_client(AddTwoInts, 'add_two_ints')`: Creates a client for the `add_two_ints` service.
*   `self.cli.wait_for_service(...)`: Ensures the service server is available before sending a request.
*   `self.cli.call_async(self.req)`: Sends the request asynchronously and returns a `Future` object.
*   `rclpy.spin_once(add_two_ints_client)`: Processes a single set of callbacks (e.g., waiting for the service response).
*   `add_two_ints_client.future.done()` and `add_two_ints_client.future.result()`: Checks if the asynchronous call is complete and retrieves the result.

### 2.4.5 Update `setup.py` and Run

Add the new service nodes to `setup.py`:

```python
# setup.py (excerpt)

    entry_points={
        'console_scripts': [
            'simple_node = my_robot_controller.nodes.simple_node:main',
            'publisher_node = my_robot_controller.nodes.publisher_node:main',
            'subscriber_node = my_robot_controller.nodes.subscriber_node:main',
            'add_two_ints_server = my_robot_controller.nodes.add_two_ints_server:main',
            'add_two_ints_client = my_robot_controller.nodes.add_two_ints_client:main',
        ],
    },
```

Build your package and source:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 2.2: Using the `AddTwoInts` Service**

1.  Open two separate terminal windows.
2.  In **Terminal 1**, run the service server:

    ```bash
    ros2 run my_robot_controller add_two_ints_server
    ```

3.  In **Terminal 2**, run the service client with two numbers:

    ```bash
    ros2 run my_robot_controller add_two_ints_client 5 7
    ```

You should see the server logging the incoming request and sending a response, and the client logging the received sum.

#### Diagram Placeholder: ROS 2 Service Client/Server
_Placeholder for a diagram showing a service client sending a request message to a service server, and the server sending a response message back to the client._

## 2.5 Actions

Actions are designed for long-running, interruptible tasks that provide continuous feedback. They are more complex than topics or services but are essential for behaviors like navigation.

### 2.5.1 Defining a Custom Action (`Fibonacci.action`)

Similar to services, we define custom actions. Create a directory `action` in your `my_robot_controller` package and a file `Fibonacci.action`:

```bash
cd ~/ros2_ws/src/my_robot_controller
mkdir action
touch action/Fibonacci.action
```

Add the following content to `action/Fibonacci.action`:

```
# Goal
int32 order
---
# Result
int32[] sequence
---
# Feedback
int32[] partial_sequence
```

**Explanation:**
*   `Goal`: The input to the action (e.g., what to do).
*   `Result`: The final outcome of the action.
*   `Feedback`: Intermediate updates on the action's progress.

### 2.5.2 Updating `package.xml` and `CMakeLists.txt` for Actions

Similar to services, you need to update `package.xml` and `CMakeLists.txt`.

**`package.xml` (no additional changes needed for `rosidl_default_generators` etc. if already added for services, but ensure they are there):**

```xml
  <build_depend>rosidl_default_generators</build_depend>
  <exec_depend>rosidl_default_runtime</exec_depend>
  <member_of_group>rosidl_interface_packages</member_of_group>
```

**`CMakeLists.txt` (add `action/Fibonacci.action`):**

```cmake
find_package(rosidl_default_generators REQUIRED)

rosidl_generate_interfaces(${PROJECT_NAME}
  "srv/AddTwoInts.srv"
  "action/Fibonacci.action"
)
```

### 2.5.3 Creating an Action Server (`fibonacci_action_server.py`)

Create `my_robot_controller/nodes/fibonacci_action_server.py`:

```python
# my_robot_controller/nodes/fibonacci_action_server.py

import time
import rclpy
from rclpy.action import ActionServer, ActionClient
from rclpy.node import Node

from my_robot_controller.action import Fibonacci # Import our custom action message

class FibonacciActionServer(Node):

    def __init__(self):
        super().__init__('fibonacci_action_server')
        self._action_server = ActionServer(
            self,
            Fibonacci,
            'fibonacci',
            self.execute_callback)
        self.get_logger().info('Fibonacci action server has been started!')

    def execute_callback(self, goal_handle):
        self.get_logger().info('Executing goal...')

        feedback_msg = Fibonacci.Feedback()
        feedback_msg.partial_sequence = [0, 1]

        # Compute Fibonacci sequence with feedback
        for i in range(1, goal_handle.request.order):
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                self.get_logger().info('Goal canceled')
                return Fibonacci.Result()

            feedback_msg.partial_sequence.append(
                feedback_msg.partial_sequence[i] + feedback_msg.partial_sequence[i-1])
            self.get_logger().info(f'Feedback: {feedback_msg.partial_sequence}')
            goal_handle.publish_feedback(feedback_msg)
            time.sleep(1) # Simulate long-running task

        goal_handle.succeed()

        result = Fibonacci.Result()
        result.sequence = feedback_msg.partial_sequence
        return result

def main(args=None):
    rclpy.init(args=args)
    fibonacci_action_server = FibonacciActionServer()
    rclpy.spin(fibonacci_action_server)

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `ActionServer(self, Fibonacci, 'fibonacci', self.execute_callback)`: Creates an action server for the `Fibonacci` action type, named `fibonacci`, and `execute_callback` is called when a new goal is received.
*   `goal_handle.is_cancel_requested`: Checks if the client has requested to cancel the goal.
*   `goal_handle.publish_feedback(feedback_msg)`: Sends periodic feedback to the client.
*   `goal_handle.succeed()` / `goal_handle.canceled()`: Marks the goal as succeeded or canceled.

### 2.5.4 Creating an Action Client (`fibonacci_action_client.py`)

Create `my_robot_controller/nodes/fibonacci_action_client.py`:

```python
# my_robot_controller/nodes/fibonacci_action_client.py

import rclpy
from rclpy.action import ActionClient
from rclpy.node import Node
from my_robot_controller.action import Fibonacci

class FibonacciActionClient(Node):

    def __init__(self):
        super().__init__('fibonacci_action_client')
        self._action_client = ActionClient(self, Fibonacci, 'fibonacci')

    def send_goal(self, order):
        goal_msg = Fibonacci.Goal()
        goal_msg.order = order

        self.get_logger().info('Waiting for action server...')
        self._action_client.wait_for_server()

        self.get_logger().info('Sending goal...')
        self._send_goal_future = self._action_client.send_goal_async(goal_msg, feedback_callback=self.feedback_callback)

        self._send_goal_future.add_done_callback(self.goal_response_callback)

    def goal_response_callback(self, future):
        goal_handle = future.result()
        if not goal_handle.accepted:
            self.get_logger().info('Goal rejected :(')
            return

        self.get_logger().info('Goal accepted :)')

        self._get_result_future = goal_handle.get_result_async()
        self._get_result_future.add_done_callback(self.get_result_callback)

    def get_result_callback(self, future):
        result = future.result().result
        self.get_logger().info(f'Result: {list(result.sequence)}')
        rclpy.shutdown()

    def feedback_callback(self, feedback_msg):
        feedback = feedback_msg.feedback
        self.get_logger().info(f'Received feedback: {list(feedback.partial_sequence)}')

def main(args=None):
    rclpy.init(args=args)

    action_client = FibonacciActionClient()
    action_client.send_goal(10) # Request Fibonacci sequence of order 10

    rclpy.spin(action_client)

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `ActionClient(self, Fibonacci, 'fibonacci')`: Creates an action client for the `Fibonacci` action.
*   `self._action_client.wait_for_server()`: Waits until the action server is available.
*   `self._action_client.send_goal_async(goal_msg, feedback_callback=self.feedback_callback)`: Sends a goal asynchronously and registers a callback for feedback.
*   `goal_response_callback`: Called when the goal is accepted or rejected by the server.
*   `get_result_callback`: Called when the action is complete and the result is available.
*   `feedback_callback`: Called whenever the action server publishes feedback.

### 2.5.5 Update `setup.py` and Run

Add the new action nodes to `setup.py`:

```python
# setup.py (excerpt)

    entry_points={
        'console_scripts': [
            'simple_node = my_robot_controller.nodes.simple_node:main',
            'publisher_node = my_robot_controller.nodes.publisher_node:main',
            'subscriber_node = my_robot_controller.nodes.subscriber_node:main',
            'add_two_ints_server = my_robot_controller.nodes.add_two_ints_server:main',
            'add_two_ints_client = my_robot_controller.nodes.add_two_ints_client:main',
            'fibonacci_action_server = my_robot_controller.nodes.fibonacci_action_server:main',
            'fibonacci_action_client = my_robot_controller.nodes.fibonacci_action_client:main',
        ],
    },
```

Build your package and source:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 2.3: Using the Fibonacci Action**

1.  Open two separate terminal windows.
2.  In **Terminal 1**, run the action server:

    ```bash
    ros2 run my_robot_controller fibonacci_action_server
    ```

3.  In **Terminal 2**, run the action client:

    ```bash
    ros2 run my_robot_controller fibonacci_action_client
    ```

You will see the client sending a goal, the server executing the Fibonacci sequence, sending feedback, and finally returning the result to the client.

#### Diagram Placeholder: ROS 2 Action Client/Server with Feedback
_Placeholder for a diagram showing an action client sending a goal to an action server, the server providing periodic feedback to the client, and finally sending a result. Include a path for cancellation._

## 2.6 Parameters

Parameters allow you to configure nodes at runtime without recompiling. Each node has its own set of parameters.

### 2.6.1 Declaring and Using Parameters

Let's modify our `simple_node.py` to use a parameter for a "message content".

```python
# my_robot_controller/nodes/parameter_node.py (new file for clarity, but you could modify simple_node)

import rclpy
from rclpy.node import Node

class ParameterNode(Node):

    def __init__(self):
        super().__init__('parameter_node')
        self.declare_parameter('message_content', 'Default message from parameter node!')

        # Get the parameter value
        message_content = self.get_parameter('message_content').get_parameter_value().string_value
        self.get_logger().info(f"Node started with message: {message_content}")

def main(args=None):
    rclpy.init(args=args)
    node = ParameterNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `self.declare_parameter('message_content', 'Default message from parameter node!')`: Declares a parameter named `message_content` with a default string value.
*   `self.get_parameter(...)`: Retrieves the current value of the parameter.

### 2.6.2 Update `setup.py` and Run with Parameters

Add `parameter_node` to `setup.py`:

```python
# setup.py (excerpt)

    entry_points={
        'console_scripts': [
            # ... other nodes ...
            'parameter_node = my_robot_controller.nodes.parameter_node:main',
        ],
    },
```

Build and source:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 2.4: Dynamic Parameter Configuration**

1.  Run the `parameter_node` without specifying any parameter:

    ```bash
    ros2 run my_robot_controller parameter_node
    ```
    You should see the default message.

2.  Run the `parameter_node` and override the `message_content` parameter:

    ```bash
    ros2 run my_robot_controller parameter_node --ros-args -p message_content:="Hello from custom parameter!"
    ```
    The node should now print the custom message.

3.  You can also inspect parameters of a running node:
    *   Start the `parameter_node` in one terminal.
    *   In a second terminal, list its parameters:

        ```bash
        ros2 param list /parameter_node
        ```
    *   Get the value of a specific parameter:

        ```bash
        ros2 param get /parameter_node message_content
        ```
    *   Set a parameter value (this will change it dynamically!):

        ```bash
        ros2 param set /parameter_node message_content "New message dynamically!"
        ```
        Observe the `parameter_node`'s log if you set up a parameter change callback (not shown here, but a common pattern).

## 2.7 Conclusion

In this chapter, you've gained hands-on experience with `rclpy` to program ROS 2 nodes. You've learned to implement various communication patterns: asynchronous data streaming with **topics** (publishers and subscribers), synchronous request-response with **services**, and long-running, feedback-enabled tasks with **actions**. Furthermore, you've explored **parameters** for dynamic node configuration.

These fundamental building blocks are crucial for developing complex and modular robotic applications in ROS 2. In the next chapter, we will shift our focus to **Robot Description with URDF & TF2**, learning how to describe the physical structure of your robot and manage its spatial transformations.

## References & Further Reading
*   [rclpy Documentation](https://docs.ros.org/en/jazzy/p/rclpy/index.html)
*   [ROS 2 Python Tutorials](https://docs.ros.org/en/jazzy/Tutorials/Beginner-CLI-Tools/Writing-A-Simple-Publisher-And-Subscriber-Python.html)

