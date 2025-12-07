---
sidebar_position: 6
---

# Chapter 6: Environment Building & Human-Robot Interaction (HRI)

In the final chapter of Module 2, we bring together our understanding of robot description, physics simulation, and sensing. A robot operates within an environment, and often, that environment includes humans. This chapter focuses on enhancing our simulated worlds by building more complex environments and exploring the exciting field of Human-Robot Interaction (HRI) within these simulations.

## 6.1 Building and Customizing Simulation Environments

Beyond just spawning a robot in an empty world, Gazebo allows for the creation of rich, interactive environments. These environments are defined primarily through `.world` files, which can include static objects, dynamic props, various terrains, lighting, and even other simulated robots.

### 6.1.1 Gazebo World Files

A `.world` file is an XML file that describes everything in your simulation environment. It typically defines:

*   **Ground Plane:** (e.g., `ground_plane` model).
*   **Lights:** (e.g., `sun` model, custom lights).
*   **Physics Engine:** Configuration for ODE, Bullet, Simbody, or DART.
*   **Models:** Static or dynamic objects, including custom meshes, simple shapes, or pre-built models from Gazebo's model database.

### 6.1.2 Adding Obstacles and Props

Let's create a simple custom world file that includes a ground plane, lighting, and a few static obstacles. Create `my_robot_controller/worlds/my_arm_world.world`:

```bash
cd ~/ros2_ws/src/my_robot_controller
mkdir worlds
touch worlds/my_arm_world.world
```

Add the following content to `worlds/my_arm_world.world`:

```xml
<?xml version="1.0" ?>
<sdf version="1.6">
  <world name="my_arm_world">

    <!-- Sun light source -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Ground plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Simple box obstacle -->
    <model name="box_obstacle">
      <pose>1 0 0.25 0 0 0</pose>
      <static>true</static>
      <link name="box_link">
        <collision name="collision">
          <geometry>
            <box>0.5 0.5 0.5</box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>0.5 0.5 0.5</box>
          </geometry>
          <material>
            <ambient>0.8 0.2 0.2 1</ambient>
            <diffuse>0.8 0.2 0.2 1</diffuse>
          </material>
        </visual>
      </link>
    </model>

    <!-- Another cylinder obstacle -->
    <model name="cylinder_obstacle">
      <pose>0 1 0.25 0 0 0</pose>
      <static>true</static>
      <link name="cylinder_link">
        <collision name="collision">
          <geometry>
            <cylinder>0.25 0.5</cylinder>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <cylinder>0.25 0.5</cylinder>
          </geometry>
          <material>
            <ambient>0.2 0.8 0.2 1</ambient>
            <diffuse>0.2 0.8 0.2 1</diffuse>
          </material>
        </visual>
      </link>
    </model>

  </world>
</sdf>
```

### 6.1.3 Launching with a Custom World

Now, let's modify our `spawn_arm_gazebo.launch.py` to launch Gazebo with `my_arm_world.world` and then spawn our robot into it. We need to pass the `world` argument to the `gazebo.launch.py` file.

Update `my_robot_controller/launch/spawn_arm_gazebo.launch.py`:

```python
import os

from ament_index_python.packages import get_package_share_directory

from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node


def generate_launch_description():
    # Get the URDF file path with camera
    urdf_file_name = 'two_link_arm_with_camera.urdf'
    urdf_path = os.path.join(
        get_package_share_directory('my_robot_controller'),
        'urdf',
        urdf_file_name
    )

    # Get the custom world file path
    world_file_name = 'my_arm_world.world' # ADDED THIS LINE
    world_path = os.path.join(             # ADDED THIS LINE
        get_package_share_directory('my_robot_controller'), # ADDED THIS LINE
        'worlds',
        world_file_name
    )

    # Robot State Publisher Node
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        parameters=[{'robot_description': open(urdf_path).read()}],
        output='screen'
    )

    # Gazebo Launch - use custom world
    gazebo_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            os.path.join(get_package_share_directory('gazebo_ros'), 'launch', 'gazebo.launch.py')
        ]),
        launch_arguments={'verbose': 'false', 'paused': 'false', 'world': world_path}.items() # CHANGED HERE
    )

    # Spawn Entity Node (spawns your URDF into Gazebo)
    spawn_entity = Node(
        package='gazebo_ros',
        executable='spawn_entity.py',
        arguments=['-entity', 'two_link_arm_with_camera', '-file', urdf_path, '-x', '0', '-y', '-2', '-z', '0'], # Adjusted robot spawn pose
        output='screen'
    )

    return LaunchDescription([
        gazebo_launch,
        robot_state_publisher_node,
        spawn_entity
    ])

```

Update `setup.py` to ensure the new `worlds` directory is installed:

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
        # Add world files
        (os.path.join('share', package_name, 'worlds'), glob(os.path.join('worlds', '*.world'))), # ADDED THIS LINE
    ],

...
```

Build your package and source:

```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_controller
source install/setup.bash
```

**Exercise 6.1: Launching with a Custom Environment**

1.  Launch the simulation:

    ```bash
    ros2 launch my_robot_controller spawn_arm_gazebo.launch.py
    ```

2.  Gazebo should now open with your custom `my_arm_world.world`, featuring the sun, ground plane, and your two box/cylinder obstacles. Your robot arm will also be spawned in this environment.

#### Diagram Placeholder: Custom Gazebo World with Robot and Obstacles
_Placeholder for a screenshot or diagram showing the two-link arm model within a custom Gazebo world that includes various static obstacles._

## 6.2 Introduction to Human-Robot Interaction (HRI) in Simulation

Human-Robot Interaction (HRI) is a field dedicated to understanding, designing, and evaluating robotic systems for use by or with humans. In simulation, we can prototype and test HRI concepts without the complexities and safety concerns of physical robots.

Simulated HRI allows us to explore:

*   **Teleoperation:** Remote control of robots by a human operator.
*   **User Interfaces:** Designing intuitive ways for humans to command robots.
*   **Gesture/Voice Recognition:** Simulating human input to control robot behavior.
*   **Robot Feedback:** How robots communicate their state or intentions to humans.
*   **Safety and Collaboration:** Testing robot behavior in shared workspaces.

## 6.3 Implementing Simple HRI Scenarios (Simulated)

We can implement basic HRI scenarios by using ROS 2 topics and services to bridge human input (simulated via keyboard commands or simple UI elements) to robot actions.

### 6.3.1 Teleoperation via Keyboard

A common HRI scenario is teleoperation, where a human controls the robot remotely. We can simulate this using keyboard inputs.

Let's create a simple keyboard teleoperation node for our robot arm. This will require the robot to be controllable via `ros2_control` as discussed conceptually in Chapter 4. For this example, we will assume a simplified `Twist` message for velocity commands, which is often used for mobile robots, but can be adapted for joint velocity control if a `JointVelocityController` is configured.

First, install `teleop_twist_joy` or a similar package if you want to use existing tools:

```bash
sudo apt install ros-jazzy-teleop-twist-keyboard # A simple keyboard teleop node
```

Alternatively, you can write a custom node. Let's outline the pseudo-code for a custom keyboard teleoperation node that publishes target joint positions (assuming `ros2_control` is set up to receive `JointTrajectory` messages).

#### Pseudo-code for a keyboard-based joint position publisher:

```python
# pseudo_keyboard_teleop.py

import rclpy
from rclpy.node import Node
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
import sys
import select
import tty
import termios

# Helper function to get keyboard input without blocking
def get_key():
    fd = sys.stdin.fileno()
    old_settings = termios.tcgetattr(fd)
    try:
        tty.setraw(sys.stdin.fileno())
        ch = sys.stdin.read(1)
    finally:
        termios.tcsetattr(fd, termios.TCSADRAIN, old_settings)
    return ch

class KeyboardTeleop(Node):

    def __init__(self):
        super().__init__('keyboard_teleop')
        self.publisher = self.create_publisher(JointTrajectory, 'joint_trajectory_controller/joint_trajectory', 10)
        self.joint_names = ['joint1', 'joint2']
        self.joint_positions = [0.0, 0.0] # Current positions
        self.speed = 0.1 # Radians per key press

        self.timer = self.create_timer(0.1, self.timer_callback)

    def timer_callback(self):
        key = get_key()

        if key == 'w': # Increase joint1 position
            self.joint_positions[0] += self.speed
        elif key == 's': # Decrease joint1 position
            self.joint_positions[0] -= self.speed
        elif key == 'a': # Increase joint2 position
            self.joint_positions[1] += self.speed
        elif key == 'd': # Decrease joint2 position
            self.joint_positions[1] -= self.speed
        elif key == 'q': # Exit
            rclpy.shutdown()
            return

        # Clamp joint limits (replace with actual URDF limits)
        self.joint_positions[0] = max(min(self.joint_positions[0], 1.57), -1.57)
        self.joint_positions[1] = max(min(self.joint_positions[1], 1.57), -1.57)

        msg = JointTrajectory()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.joint_names = self.joint_names

        point = JointTrajectoryPoint()
        point.positions = self.joint_positions
        point.time_from_start.sec = 0 # Instantaneous command
        msg.points.append(point)

        self.publisher.publish(msg)
        self.get_logger().info(f'Commanding joints to: {self.joint_positions}')

def main(args=None):
    rclpy.init(args=args)
    node = KeyboardTeleop()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Note:** To make this work, you would need to complete the `ros2_control` setup for your robot arm (as discussed in Chapter 4, section 4.5.2) to receive `JointTrajectory` commands. This pseudo-code demonstrates the HRI aspect of taking keyboard input and translating it into robot commands.

### 6.3.2 Robot Feedback to Humans (Conceptual)

HRI also involves the robot communicating its state. This can be done visually (e.g., changing colors in RViz, displaying text in the simulator), audibly (simulated sounds), or through textual output (ROS 2 logs).

For example, a node could subscribe to a robot's `/joint_states` topic and, if a joint goes beyond a safe limit, log a warning message to the console or publish a visual alert in RViz.

#### Diagram Placeholder: Keyboard Teleoperation Loop
_Placeholder for a diagram showing a human operating a keyboard, input going to a ROS 2 node, which then publishes commands to the robot (e.g., via `ros2_control`) in the Gazebo simulator, with visual feedback from Gazebo/RViz._

## 6.4 Integrating User Interfaces for Interaction

For more sophisticated HRI, you can integrate graphical user interfaces (GUIs). Tools like `rqt` in ROS 2 provide a plugin-based framework for creating custom dashboards.

### 6.4.1 `rqt` and Custom Plugins

`rqt` allows you to inspect and interact with various ROS 2 functionalities through a GUI. You can run basic `rqt` tools:

```bash
rqt
```

From `rqt`, you can open plugins like `rqt_graph` (to visualize node and topic connections), `rqt_console` (for logs), `rqt_topic` (to publish/subscribe to topics), and `rqt_service` (to call services).

For custom interaction, you can develop your own `rqt` plugins using Python or C++. This involves creating a new ROS 2 package, defining the plugin, and implementing the GUI logic using Qt.

**Conceptual steps for a simple `rqt` plugin to control joints:**
1.  Create a new `ament_python` package for your `rqt` plugin.
2.  Implement a Qt-based GUI with sliders or buttons for each joint.
3.  In the plugin's Python code, create ROS 2 publishers (e.g., for `JointTrajectory`) that publish commands based on GUI widget values.

This approach provides a more user-friendly interface for controlling robots in simulation compared to raw keyboard input.

#### Diagram Placeholder: RQT Dashboard for Robot Control
_Placeholder for a screenshot or diagram of an RQT dashboard with custom widgets (e.g., sliders) controlling robot joints in a Gazebo simulation._

## 6.5 Conclusion

In this chapter, you've learned to enhance your ROS 2 simulations by building and customizing complex environments with obstacles and props using Gazebo world files. You've also been introduced to the fundamentals of Human-Robot Interaction (HRI) in a simulated context. We explored basic HRI scenarios like teleoperation via keyboard input (conceptually, requiring `ros2_control` setup) and touched upon integrating user interfaces with `rqt` for more advanced interactions.

These capabilities are vital for developing robust, user-friendly robotic systems. By creating realistic environments and designing intuitive interaction methods, you can thoroughly test your robot's capabilities and ensure effective collaboration with humans. This concludes Module 2 on simulation fundamentals, sensing, and HRI.

## References & Further Reading
*   [Gazebo Worlds Tutorial](http://classic.gazebosim.org/tutorials?tut=build_world&cat=build_robot)
*   [ROS 2 Teleop Twist Keyboard](https://github.com/ros-teleop/teleop_twist_keyboard)
*   [RQT Documentation](https://docs.ros.org/en/jazzy/Concepts/Basic/About-rqt.html)
*   [ROS 2 HRI Working Group](https://community.ros.org/wg/Human-Robot_Interaction/)

