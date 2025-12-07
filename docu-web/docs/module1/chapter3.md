---
sidebar_position: 3
---

# Chapter 3: Robot Description with URDF & TF2

In the previous chapters, we established a strong foundation in ROS 2 concepts and `rclpy` programming. Now, we'll shift our focus to how robots are physically represented and how their various parts relate to each other in space. This is crucial for tasks like visualization, simulation, and robot control. We'll cover **URDF (Unified Robot Description Format)** for describing a robot's physical structure and **TF2 (Transformations)** for managing coordinate frames.

## 3.1 Understanding URDF

**URDF** is an XML format used in ROS to describe the physical and kinematic properties of a robot. It allows you to define the robot's links (rigid bodies) and joints (connections between links) in a hierarchical structure. URDF is primarily used for:

*   **Visualization:** Displaying the robot model in tools like RViz.
*   **Simulation:** Providing a model for physics engines (e.g., Gazebo).
*   **Kinematics:** Calculating forward and inverse kinematics.
*   **Collision Detection:** Defining collision models for robot parts.

### 3.1.1 Links and Joints

At the core of URDF are two main elements:

*   **Link:** A rigid body of the robot. Links have properties like mass, inertia, visual appearance (geometry and material), and collision properties.
*   **Joint:** A connection between two links. Joints define the degrees of freedom of the robot and how links can move relative to each other.

#### Common Joint Types:
*   **`revolute`**: A rotating joint with a single axis of rotation (e.g., a wheel, a shoulder joint).
*   **`continuous`**: Similar to `revolute`, but with no limits on the angle (e.g., a continuously spinning wheel).
*   **`prismatic`**: A sliding joint with a single translational axis (e.g., a linear actuator).
*   **`fixed`**: A rigid connection between two links, with no relative motion. Useful for connecting sensors or static parts.

### 3.1.2 A Simple URDF Example (Two-Link Arm)

Let's create a basic URDF for a simple two-link robotic arm. Inside your `my_robot_controller` package, create a `urdf` directory and a file `two_link_arm.urdf`:

```bash
cd ~/ros2_ws/src/my_robot_controller
mkdir urdf
touch urdf/two_link_arm.urdf
```

Add the following content to `urdf/two_link_arm.urdf`:

```xml
<?xml version="1.0"?>
<robot name="two_link_arm">

  <!-- Base Link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.1 0.1 0.1"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
  </link>

  <!-- Link 1 -->
  <link name="link1">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
  </link>

  <!-- Joint 1 (connects base_link to link1) -->
  <joint name="joint1" type="revolute">
    <parent link="base_link"/>
    <child link="link1"/>
    <origin xyz="0 0 0.05" rpy="0 0 0"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <!-- Link 2 -->
  <link name="link2">
    <visual>
      <geometry>
        <cylinder radius="0.04" length="0.2"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
  </link>

  <!-- Joint 2 (connects link1 to link2) -->
  <joint name="joint2" type="revolute">
    <parent link="link1"/>
    <child link="link2"/>
    <origin xyz="0 0 0.2" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

</robot>
```

**Explanation:**
*   `<robot name="two_link_arm">`: The root element of our URDF, giving the robot a name.
*   `<link name="...">`: Defines a rigid body. It contains `<visual>` tags to describe how the link looks.
*   `<joint name="..." type="...">`: Defines a connection between two links.
    *   `<parent link="..."/>` and `<child link="..."/>`: Specify the two links connected by the joint.
    *   `<origin xyz="..." rpy="..."/>`: Defines the joint's position and orientation relative to its parent link.
    *   `<axis xyz="..."/>`: Specifies the axis of rotation for revolute/continuous joints or translation for prismatic joints.
    *   `<limit lower="..." upper="..."/>`: Defines the joint's range of motion (for revolute/prismatic).

### 3.1.3 Visualizing URDF in RViz

To visualize our URDF, we'll use RViz, the ROS 2 visualization tool. We'll also need a `robot_state_publisher` node to parse the URDF and publish the robot's joint states as TF2 transforms.

First, modify `package.xml` to add `xacro` and `robot_state_publisher` as dependencies:

```xml
  <depend>xacro</depend>
  <depend>robot_state_publisher</depend>
```

Then, add `xacro` to `ament_python` in `CMakeLists.txt`:

```cmake
find_package(ament_python REQUIRED)
find_package(xacro REQUIRED)
```

Now, let's create a launch file to bring up RViz and the robot state publisher. Create `my_robot_controller/launch/display_arm.launch.py`:

```bash
cd ~/ros2_ws/src/my_robot_controller
mkdir launch
touch launch/display_arm.launch.py
```

Add the following content to `launch/display_arm.launch.py`:

```python
import os

from ament_index_python.packages import get_package_share_directory

from launch import LaunchDescription
from launch_ros.actions import Node


def generate_launch_description():
    # Get the URDF file path
    urdf_file_name = 'two_link_arm.urdf'
    urdf_path = os.path.join(
        get_package_share_directory('my_robot_controller'),
        'urdf',
        urdf_file_name
    )

    # Robot State Publisher Node
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        parameters=[{'robot_description': open(urdf_path).read()}],
        output='screen'
    )

    # RViz2 Node
    rviz_node = Node(
        package='rviz2',
        executable='rviz2',
        name='rviz2',
        output='screen',
        arguments=['-d', os.path.join(get_package_share_directory('my_robot_controller'), 'rviz', 'urdf.rviz')]
    )

    return LaunchDescription([
        robot_state_publisher_node,
        rviz_node
    ])

```

We also need an RViz configuration file. Create `my_robot_controller/rviz/urdf.rviz`:

```bash
cd ~/ros2_ws/src/my_robot_controller
mkdir rviz
touch rviz/urdf.rviz
```

Add this minimal content to `rviz/urdf.rviz`. This configures RViz to display the robot model and TF transforms:

```yaml
Panels:
  - Class: rviz_default_plugins/Displays
    Expanded:
      - /TF: true
      - /RobotModel: true
    Name: Displays
    Split Screen: {}
Visualization Manager:
  Class: ""
  Displays:
    - Class: rviz_default_plugins/RobotModel
      Description: ""
      Enabled: true
      Name: RobotModel
      Robot Description: robot_description
      Update Topic: robot_description
      Visual Enabled: true
    - Class: rviz_default_plugins/TF
      Description: ""
      Enabled: true
      Frame Timeout: 15
      Name: TF
      Show Arrows: true
      Show Names: true
      Show Static Transforms: true
      Update Interval: 0
  Global Options:
    Background Color: 48 58 58
    Fixed Frame: base_link
    Frame Rate: 30
  Name: root
Toolbars:
  tool: {"name":""}
```

Finally, update `setup.py` to install the `launch` and `rviz` directories:

```python
# setup.py (excerpt)

import os
from glob import glob

...

    data_files=[
        ('share/ament_index/resource_index/packages', ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
        # Add launch files
        (os.path.join('share', package_name, 'launch'), glob(os.path.join('launch', '*.launch.py'))),
        # Add URDF files
        (os.path.join('share', package_name, 'urdf'), glob(os.path.join('urdf', '*.urdf'))),
        # Add RViz config files
        (os.path.join('share', package_name, 'rviz'), glob(os.path.join('rviz', '*.rviz'))),
    ],

...
```

Build your package and source:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 3.1: Visualize Your Robot Arm in RViz**

1.  Run the launch file:

    ```bash
    ros2 launch my_robot_controller display_arm.launch.py
    ```

2.  An RViz window should open, displaying your two-link arm. You might need to adjust the view to see it properly.

3.  You won't see the arm move yet, as we haven't implemented joint control. This exercise is purely for visualization.

#### Diagram Placeholder: URDF Visualization in RViz
_Placeholder for a screenshot or diagram showing the two-link arm model rendered in RViz, with TF frames visible._

## 3.2 Introduction to TF2 (Transformations)

**TF2** is a library that keeps track of multiple coordinate frames and allows you to transform points, vectors, and other data between any two coordinate frames at any point in time. In robotics, everything is about transformations: the robot's base relative to the world, a sensor relative to the robot's base, an object relative to the sensor, etc.

### 3.2.1 Coordinate Frames and Transforms

*   **Coordinate Frame:** A reference system for positions and orientations.
*   **Transform:** A mathematical description of how to move from one coordinate frame to another (translation + rotation).

TF2 maintains a tree of coordinate frames, representing the kinematic chain of your robot and its environment.

### 3.2.2 TF2 Broadcasters and Listeners

To use TF2, nodes typically act as either **broadcasters** or **listeners**.

*   **TF2 Broadcaster:** A node that publishes transforms, informing the TF2 tree about the spatial relationship between two frames.
*   **TF2 Listener:** A node that queries the TF2 tree to get the transform between two existing frames.

### 3.2.3 Implementing a TF2 Broadcaster (`static_tf_publisher.py`)

Let's add a static transform broadcaster to represent a camera mounted on `link2` of our robot arm. Create `my_robot_controller/nodes/static_tf_publisher.py`:

```python
# my_robot_controller/nodes/static_tf_publisher.py

import rclpy
from rclpy.node import Node
from tf2_ros import StaticTransformBroadcaster
from geometry_msgs.msg import TransformStamped

class StaticTFBroadcaster(Node):

    def __init__(self):
        super().__init__('static_tf_publisher')
        self.broadcaster = StaticTransformBroadcaster(self)
        self.make_static_transform()

    def make_static_transform(self):
        t = TransformStamped()

        t.header.stamp = self.get_clock().now().to_msg()
        t.header.frame_id = 'link2'  # Parent frame
        t.child_frame_id = 'camera_frame' # Child frame

        t.transform.translation.x = 0.0
        t.transform.translation.y = 0.0
        t.transform.translation.z = 0.1 # 10 cm above link2

        t.transform.rotation.x = 0.0
        t.transform.rotation.y = 0.0
        t.transform.rotation.z = 0.0
        t.transform.rotation.w = 1.0 # No rotation (identity quaternion)

        self.broadcaster.sendTransform(t)
        self.get_logger().info('Published static transform from link2 to camera_frame')

def main(args=None):
    rclpy.init(args=args)
    node = StaticTFBroadcaster()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `StaticTransformBroadcaster(self)`: Used for publishing transforms that do not change over time.
*   `TransformStamped`: The message type used to represent a transform, including a timestamp and frame IDs.
*   `t.header.frame_id`: The parent frame (the origin of the transform).
*   `t.child_frame_id`: The child frame (the frame being transformed).

### 3.2.4 Implementing a TF2 Listener (`tf_listener.py`)

Now, let's create a listener that can query the TF2 tree to find the transform between `base_link` and `camera_frame`. Create `my_robot_controller/nodes/tf_listener.py`:

```python
# my_robot_controller/nodes/tf_listener.py

import math
import rclpy
from rclpy.node import Node
from tf2_ros import TransformException
from tf2_ros.buffer import Buffer
from tf2_ros.transform_listener import TransformListener

class TFListener(Node):

    def __init__(self):
        super().__init__('tf_listener')
        self.target_frame = self.declare_parameter(
          'target_frame', 'camera_frame').get_parameter_value().string_value

        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)

        # Create a timer to constantly look up transforms
        self.timer = self.create_timer(1.0, self.on_timer)

    def on_timer(self):
        from_frame_rel = self.target_frame
        to_frame_abs = 'base_link' # Always relative to base_link

        try:
            # Get the transform from target_frame to base_link
            t = self.tf_buffer.lookup_transform(
                to_frame_abs, # target_frame
                from_frame_rel, # source_frame
                rclpy.time.Time())
        except TransformException as ex:
            self.get_logger().info(f'Could not transform {to_frame_abs} to {from_frame_rel}: {ex}')
            return

        self.get_logger().info(f'Transform from {from_frame_rel} to {to_frame_abs}:')
        self.get_logger().info(f'  Translation: x={t.transform.translation.x:.2f}, y={t.transform.translation.y:.2f}, z={t.transform.translation.z:.2f}')
        self.get_logger().info(f'  Rotation: x={t.transform.rotation.x:.2f}, y={t.transform.rotation.y:.2f}, z={t.transform.rotation.z:.2f}, w={t.transform.rotation.w:.2f}')

def main(args=None):
    rclpy.init(args=args)
    node = TFListener()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Explanation:**
*   `tf2_ros.buffer.Buffer()`: A buffer that stores all transforms over time.
*   `tf2_ros.transform_listener.TransformListener(self.tf_buffer, self)`: Listens for transforms and populates the buffer.
*   `self.tf_buffer.lookup_transform(target_frame, source_frame, time)`: The core TF2 function to get the transform between two frames at a specific time.
    *   `rclpy.time.Time()` for `time` means "the latest available transform."

### 3.2.5 Update `setup.py` and Run

Add the new TF2 nodes to `setup.py`:

```python
# setup.py (excerpt)

    entry_points={
        'console_scripts': [
            # ... other nodes ...
            'static_tf_publisher = my_robot_controller.nodes.static_tf_publisher:main',
            'tf_listener = my_robot_controller.nodes.tf_listener:main',
        ],
    },
```

Build your package and source:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 3.2: Observing TF2 Transforms**

1.  Open three separate terminal windows.

2.  In **Terminal 1**, launch the RViz display with the robot state publisher:

    ```bash
    ros2 launch my_robot_controller display_arm.launch.py
    ```

3.  In **Terminal 2**, run the static TF publisher:

    ```bash
    ros2 run my_robot_controller static_tf_publisher
    ```

4.  In **Terminal 3**, run the TF listener:

    ```bash
    ros2 run my_robot_controller tf_listener
    ```

5.  In RViz, you should now see a new frame, `camera_frame`, attached to `link2`. Also, the TF listener in Terminal 3 should be continuously printing the transform from `camera_frame` to `base_link`.

#### Diagram Placeholder: TF2 Tree Visualization
_Placeholder for a diagram showing the TF2 tree, illustrating `world` -> `base_link` -> `link1` -> `link2` -> `camera_frame` and the conceptual flow of transforms._

## 3.3 Conclusion

In this chapter, you've gained an understanding of how to describe your robot's physical structure using **URDF**, defining its **links** and **joints**. You learned how to visualize these models in **RViz** with the help of the `robot_state_publisher`. Furthermore, you delved into **TF2**, a powerful library for managing **coordinate frames** and **transforms**, and implemented both **TF2 broadcasters** and **listeners** in Python.

These tools are indispensable for any serious robotics development, enabling accurate visualization, simulation, and precise control of robotic systems. With this knowledge, you are well-equipped to start defining and understanding the spatial relationships within your own robotic projects.

## References & Further Reading
*   [URDF Tutorials](https://docs.ros.org/en/jazzy/Tutorials/Intermediate-CLI-Tools/URDF/Build-A-Visual-Robot-Model-with-URDF-From-Scratch.html)
*   [TF2 Tutorials](https://docs.ros.org/en/jazzy/Tutorials/Intermediate-CLI-Tools/Tf2/Introduction-To-TF2.html)

